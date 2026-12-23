import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SKILL_DIR = join(ROOT, 'skills', 'legal-checker')
const REFERENCES_DIR = join(SKILL_DIR, 'references')

const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8')
const skill = read('skills', 'legal-checker', 'SKILL.md')
const readme = read('README.md')
const boundaries = readFileSync(join(REFERENCES_DIR, 'boundaries.md'), 'utf8')
const sources = readFileSync(join(REFERENCES_DIR, 'sources.md'), 'utf8')

const referenceFiles = readdirSync(REFERENCES_DIR).filter((name) => name.endsWith('.md'))

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

// 免責の6点。どれか1つでも消えたら、利用者が結果を過信しうる。
const DISCLAIMER_POINTS = [
  /一般的な情報/,
  /法的助言ではありません/,
  /正確さ・完全さは保証できません/,
  /最終的な判断は/,
  /弁護士へ確認してください/,
  /争いになっている案件には使えません/,
]

test('plugin.json は公開に必要な項目を持つ', () => {
  const plugin = JSON.parse(read('.claude-plugin', 'plugin.json'))
  assert.equal(plugin.name, 'ff-legal-checker')
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/feel-flow/ff-legal-checker')
  assert.match(plugin.description, /legal-checker/)
  assert.ok(plugin.description.length <= 500, 'description は500文字以内')
})

test('マーケットプレイスから1つのプラグインとして見つかる', () => {
  // 公開リポジトリではルート、管理元では公開用の雛形の位置にある。
  const candidates = [
    join(ROOT, '..', '..', 'oss', 'ff-legal-checker', '.claude-plugin', 'marketplace.json'),
    join(ROOT, '..', '..', '.claude-plugin', 'marketplace.json'),
  ]
  const path = candidates.find((candidate) => existsSync(candidate))
  assert.ok(path, 'marketplace.json が見つからない')
  const marketplace = JSON.parse(readFileSync(path, 'utf8'))
  const entry = marketplace.plugins.find(({ name }) => name === 'ff-legal-checker')
  assert.ok(entry, 'ff-legal-checker のエントリが無い')
  assert.equal(entry.source, './plugins/ff-legal-checker')
})

test('SKILL.md の frontmatter はフォルダ名と一致し、長さの上限に収まる', () => {
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/)
  assert.ok(frontmatter, 'frontmatter が無い')
  assert.match(frontmatter[1], /^name: legal-checker$/m)
  const description = frontmatter[1].match(/^description: (.+)$/m)
  assert.ok(description, 'description が無い')
  assert.ok(description[1].length <= 1024, 'description は1024文字以内')
  assert.match(description[1], /弁護士ではありません/)
})

test('SKILL.md が案内する参照ファイルと、実在するファイルが一致する', () => {
  const mentioned = new Set(
    [...skill.matchAll(/`references\/([a-z-]+\.md)`/g)].map((match) => match[1]),
  )
  assert.ok(mentioned.size > 0, '参照ファイルの案内が見つからない')
  assert.deepEqual([...mentioned].sort(), [...referenceFiles].sort())
})

test('スキルのフォルダは外のファイルに頼らない', () => {
  for (const path of walk(SKILL_DIR)) {
    assert.doesNotMatch(readFileSync(path, 'utf8'), /\]\(\.\.\/\.\.\/|`\.\.\/\.\.\//, path)
  }
})

test('出典の記号は、すべて台帳にあり、台帳の記号はすべて使われている', () => {
  const defined = new Set([...sources.matchAll(/^\| ([A-Z]+-\d+) \|/gm)].map((match) => match[1]))
  const used = new Set()
  for (const name of referenceFiles.filter((file) => file !== 'sources.md')) {
    const text = readFileSync(join(REFERENCES_DIR, name), 'utf8')
    for (const [, block] of text.matchAll(/〔([^〕]*)〕/g)) {
      for (const [id] of block.matchAll(/[A-Z]+-\d+/g)) used.add(id)
    }
    // 裁判例は早見表の1列目に記号を置く。
    for (const [, id] of text.matchAll(/^\| (CASE-\d+) \|/gm)) used.add(id)
  }
  assert.ok(defined.size > 0, '台帳に記号が無い')
  assert.deepEqual([...used].sort(), [...defined].sort())
})

test('台帳の各行は、確認の深さを示す', () => {
  const rows = sources.split('\n').filter((line) => /^\| [A-Z]+-\d+ \|/.test(line))
  assert.ok(rows.length > 0, '台帳の行が無い')
  for (const row of rows) {
    const lastCell = row.split('|').at(-2).trim()
    assert.match(lastCell, /^(本文|抜粋|二次)/, row)
  }
  assert.match(sources, /最終確認日: \*\*\d{4}-\d{2}-\d{2}\*\*/)
})

test('免責の6点が、README と結果の末尾の文の両方にある', () => {
  const closing = boundaries.split('## 結果の末尾に置く文')[1]?.split('\n## ')[0] ?? ''
  const limits = readme.split('## できないこと')[1]?.split('\n## ')[0] ?? ''
  assert.ok(closing && limits, '免責を書く節が無い')
  const [longForm, shortForm] = closing.split('短い形:')
  assert.ok(longForm && shortForm, '長い形と短い形の両方が要る')
  // 6点の一覧ではなく、利用者に見せる引用文の中にあることを確かめる。
  const quoted = (text) => text.split('\n').filter((line) => line.startsWith('>')).join('\n')
  for (const form of [longForm, shortForm]) {
    for (const point of DISCLAIMER_POINTS) assert.match(quoted(form), point)
  }
  for (const point of DISCLAIMER_POINTS.slice(0, 5)) assert.match(limits, point)
  assert.match(limits, /争いになっている案件/)
})

test('最初の返答で、弁護士ではないことと、争いのある案件は扱えないことを伝える', () => {
  const greeting = boundaries.split('## 受付のあいさつ')[1]?.split('\n## ')[0] ?? ''
  assert.match(greeting, /弁護士ではありません/)
  assert.match(greeting, /最終判断はできません/)
  assert.match(greeting, /争いになっている案件には使えません/)
  assert.match(skill, /争いが起きている案件と、争いになるのがほぼ避けられない案件は点検しない/)
  assert.match(skill, /それだけは1問で確かめてから/)
  assert.match(skill, /本人（自社）が結ぶ契約だけを扱う/)
})

test('言い過ぎの宣伝文句を使わない', () => {
  const plugin = read('.claude-plugin', 'plugin.json')
  for (const text of [readme, plugin, skill]) {
    assert.doesNotMatch(text, /完全無料|見落としゼロ|適法確認済み|お墨付き|弁護士不要/)
  }
})

test('README の導入手順は、公開リポジトリとプラグイン名に合っている', () => {
  assert.match(readme, /claude plugin marketplace add feel-flow\/ff-legal-checker/)
  assert.match(readme, /claude plugin install ff-legal-checker@ff-legal-checker/)
  assert.match(readme, /codex plugin add ff-legal-checker@ff-legal-checker/)
})

test('README の相対リンク先が存在する', () => {
  const targets = [...readme.matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)].map((match) => match[1])
  assert.ok(targets.length > 0, 'README に相対リンクが見つからない')
  for (const target of targets) assert.ok(existsSync(join(ROOT, target)), `README.md -> ${target}`)
})

test('配布物に PDF などのバイナリを含めない', () => {
  for (const path of walk(ROOT)) {
    assert.doesNotMatch(path, /\.(pdf|docx?|xlsx?|pptx?|zip|png|jpe?g)$/i)
  }
})

test('練習用の契約書は、架空であることと、使わないでほしいことを示す', () => {
  const sample = read('examples', 'sample-contract.md')
  assert.match(sample, /架空/)
  assert.match(sample, /実際の契約には使わないでください/)
})

test('公開リポジトリの表紙の README も、弁護士でないことと限界を示し、言い過ぎない', () => {
  // 公開リポジトリではルート、管理元では公開用の雛形の位置にある。
  const path = [
    join(ROOT, '..', '..', 'oss', 'ff-legal-checker', 'README.md'),
    join(ROOT, '..', '..', 'README.md'),
  ].find((candidate) => existsSync(candidate))
  assert.ok(path, '表紙の README が見つからない')
  const front = readFileSync(path, 'utf8')
  for (const point of [
    /弁護士ではありません/,
    /最終判断はできません/,
    /争いになっている案件には使えません/,
    /弁護士による監修は受けていません/,
  ]) assert.match(front, point)
  assert.doesNotMatch(front, /完全無料|見落としゼロ|適法確認済み|お墨付き|弁護士不要/)
  assert.match(front, /claude plugin marketplace add feel-flow\/ff-legal-checker/)
  assert.match(front, /claude plugin install ff-legal-checker@ff-legal-checker/)
  // プラグインの README が、この見出しへリンクしている。
  assert.match(front, /^## 見ている法律と資料$/m)
  // 公開時は、雛形・plugins/・プラグインの LICENSE の写しが、同じルートに並ぶ。
  // それ以外の管理元のファイルは公開されないので、リンク先として認めない。
  const resolve = (target) => {
    if (target === 'LICENSE') return join(ROOT, 'LICENSE')
    if (target.startsWith('plugins/ff-legal-checker/')) return join(ROOT, '..', '..', target)
    return join(dirname(path), target)
  }
  const targets = [...front.matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)].map((match) => match[1])
  assert.ok(targets.length > 0, '表紙の README に相対リンクが見つからない')
  for (const target of targets) assert.ok(existsSync(resolve(target)), `表紙の README -> ${target}`)
})

test('README の「監修は受けていません」の版は、plugin.json と同じ', () => {
  const { version } = JSON.parse(read('.claude-plugin', 'plugin.json'))
  assert.ok(readme.includes(`弁護士による監修は受けていません（v${version} 時点）`), `README の版が ${version} ではない`)
})
