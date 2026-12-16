const test = require('node:test');
const assert = require('node:assert/strict');
const { ProjectSection, SectionBook } = require('../sections.js');
const records = require('../content.js');

const ids = book => book.visible().map(section => section.id);
const opened = book => book.visible().filter(section => section.expanded).map(section => section.id);

test('본문 검색은 앞뒤 공백과 영문 대소문자를 무시한다', () => {
  const book = new SectionBook(records);
  book.search('  sQLiTe  ');
  assert.deepEqual(ids(book), ['stack']);
  book.search('정답률');
  assert.deepEqual(ids(book), ['lessons', 'plans']);
});

test('검색 결과가 없어도 공백을 입력하면 전체가 원래 순서로 돌아온다', () => {
  const book = new SectionBook(records);
  book.search('미일치1234');
  assert.deepEqual(book.visible(), []);
  book.search('   ');
  assert.deepEqual(ids(book), records.map(record => record.id));
});

test('검색 중 사용 기술을 접어도 숨겨진 주요 기능은 열린 상태를 유지한다', () => {
  const book = new SectionBook(records);
  assert.deepEqual(opened(book), []);
  book.toggle('features');
  book.toggle('stack');
  assert.deepEqual(opened(book), ['features', 'stack']);
  book.search('sqlite');
  assert.deepEqual(opened(book), ['stack']);
  book.toggle('stack');
  book.search('');
  assert.deepEqual(opened(book), ['features']);
});

test('잘못된 요청을 거부한 후에도 검색 조건과 펼침 상태가 유지된다', () => {
  const book = new SectionBook(records);
  book.search('SQLite');
  book.toggle('stack');
  assert.throws(() => book.toggle('missing-id'));
  assert.throws(() => book.search(null));
  assert.deepEqual(ids(book), ['stack']);
  assert.deepEqual(opened(book), ['stack']);
});

test('빈 제목, 잘못된 ID, 빈 본문과 중복 ID를 거부한다', () => {
  const first = records[0];
  assert.throws(() => new ProjectSection({ ...first, title: '   ' }));
  assert.throws(() => new ProjectSection({ ...first, id: '1 invalid' }));
  assert.throws(() => new ProjectSection({ ...first, paragraphs: [] }));
  assert.throws(() => new SectionBook([first, first]));
});

test('입력 자료와 반환 배열을 바꿔도 내부의 항목과 본문은 보존된다', () => {
  const copy = { ...records[0], paragraphs: [...records[0].paragraphs] };
  const book = new SectionBook([copy]);
  copy.paragraphs[0] = '외부 수정';
  book.visible().pop();
  assert.deepEqual(book.visible()[0].paragraphs, records[0].paragraphs);
});

test('화면에 전달한 스냅샷을 바꿔도 원본 객체의 상태는 달라지지 않는다', () => {
  const book = new SectionBook(records);
  const snapshot = book.visible()[0];
  snapshot.expanded = true;
  snapshot.paragraphs[0] = '수정한 문단';
  const current = book.visible()[0];
  assert.equal(current.expanded, false);
  assert.equal(current.paragraphs[0], records[0].paragraphs[0]);
});

test('빈 목록에서도 검색할 수 있고 새 항목의 제목과 요약도 검색된다', () => {
  const empty = new SectionBook([]);
  empty.search('기록');
  assert.deepEqual(empty.visible(), []);

  const extra = { id: 'demo', title: '시연회', summary: '질의응답', paragraphs: ['발표 내용'] };
  const book = new SectionBook([...records, extra]);
  for (const query of ['시연회', '질의응답']) {
    book.search(query);
    assert.deepEqual(ids(book), ['demo']);
  }
  book.toggle('demo');
  assert.deepEqual(opened(book), ['demo']);
});
