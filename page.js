// 브라우저의 입력을 받아 모델에 요청하고, 돌아온 값으로 화면을 갱신한다.
class PortfolioPage {
  constructor(book) {
    this.book = book;
    this.input = document.querySelector('#query');
    this.results = document.querySelector('#results');
    this.count = document.querySelector('#count');
    this.template = document.querySelector('#section-template');

    this.input.addEventListener('input', () => this.search());
    document.querySelector('#reset').addEventListener('click', () => {
      this.input.value = '';
      this.search();
      this.input.focus();
    });
    this.search();
  }

  search() {
    this.book.search(this.input.value);
    this.render();
  }

  render() {
    const items = this.book.visible();
    this.count.textContent = items.length
      ? items.length + '개 항목 · 제목을 누르면 내용을 펼치거나 접을 수 있습니다.'
      : '검색 결과가 없습니다. 다른 단어를 입력하거나 검색을 초기화하세요.';
    this.results.replaceChildren();
    for (const item of items) {
      this.results.append(this.createArticle(item));
    }
  }

  createArticle(item) {
    const article = this.template.content.querySelector('article').cloneNode(true);
    const button = article.querySelector('button');
    const body = article.querySelector('.body');
    body.id = 'body-' + item.id;
    body.hidden = !item.expanded;
    button.id = 'button-' + item.id;
    button.setAttribute('aria-controls', body.id);
    button.setAttribute('aria-expanded', String(item.expanded));
    button.addEventListener('click', () => {
      this.book.toggle(item.id);
      this.render();
      // 새 버튼으로 키보드 초점을 돌려준다.
      document.getElementById(button.id).focus({ preventScroll: true });
    });

    this.writeText(article.querySelector('.title'), item.title);
    this.writeText(article.querySelector('.summary'), item.summary);
    for (const paragraph of item.paragraphs) {
      const p = document.createElement('p');
      this.writeText(p, paragraph);
      body.append(p);
    }
    return article;
  }

  // 검색어를 HTML로 해석하지 않고 일치하는 문자열만 강조한다.
  writeText(target, text) {
    const keyword = this.input.value.trim().toLowerCase();
    const lower = text.toLowerCase();
    let start = 0;
    while (keyword) {
      const index = lower.indexOf(keyword, start);
      if (index === -1) break;
      const mark = document.createElement('mark');
      mark.textContent = text.slice(index, index + keyword.length);
      target.append(text.slice(start, index), mark);
      start = index + keyword.length;
    }
    target.append(text.slice(start));
  }
}

new PortfolioPage(new SectionBook(records));
