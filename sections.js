// 한 항목이 자신의 내용과 펼침 상태를 관리한다.
class ProjectSection {
  #expanded = false;
  #content;

  constructor({ id, title, summary, paragraphs }) {
    if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) {
      throw new TypeError('항목 ID는 영문 소문자로 시작하고 소문자, 숫자, -만 사용할 수 있습니다.');
    }
    if (!Array.isArray(paragraphs) || paragraphs.length === 0) {
      throw new TypeError('본문에는 한 문단 이상이 필요합니다.');
    }
    for (const text of [title, summary, ...paragraphs]) {
      if (typeof text !== 'string' || !text.trim()) {
        throw new TypeError('제목, 요약, 본문은 비울 수 없습니다.');
      }
    }
    // 입력한 배열이 나중에 바뀌어도 보관한 내용은 달라지지 않는다.
    this.#content = { id, title, summary, paragraphs: [...paragraphs] };
  }

  matches(keyword) {
    const { title, summary, paragraphs } = this.#content;
    return [title, summary, ...paragraphs].some(text => text.toLowerCase().includes(keyword));
  }

  toggle() {
    this.#expanded = !this.#expanded;
  }

  snapshot() {
    // 화면에는 복사본만 준다. 문단은 문자열이므로 배열까지만 복사하면 된다.
    return { ...this.#content, paragraphs: [...this.#content.paragraphs], expanded: this.#expanded };
  }
}

// 전체 항목과 검색 조건을 보관하고, 변경 요청을 해당 항목에 전달한다.
class SectionBook {
  #sections = new Map();
  #keyword = '';

  constructor(records) {
    for (const record of records) {
      if (this.#sections.has(record.id)) {
        throw new Error('중복된 항목 ID입니다. ' + record.id);
      }
      this.#sections.set(record.id, new ProjectSection(record));
    }
  }

  search(query) {
    if (typeof query !== 'string') {
      throw new TypeError('검색어는 문자열이어야 합니다.');
    }
    this.#keyword = query.trim().toLowerCase();
  }

  toggle(id) {
    const section = this.#sections.get(id);
    if (!section) {
      throw new Error('존재하지 않는 항목입니다.');
    }
    section.toggle();
  }

  visible() {
    const result = [];
    for (const section of this.#sections.values()) {
      if (section.matches(this.#keyword)) {
        result.push(section.snapshot());
      }
    }
    return result;
  }
}

// 브라우저에서 사용하는 코드를 Node.js 테스트에서도 그대로 불러온다.
if (typeof module !== 'undefined') module.exports = { ProjectSection, SectionBook };
