import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseHTML } from "./helpers/mini-dom.mjs";

const root = new URL("../", import.meta.url);
for (const f of ["common", "threads", "youtube", "facebook", "instagram", "bahamut", "job104", "x", "reddit"]) await import(new URL(`src/parsers/${f}.js`, root));
const P = globalThis.OfficeParsers;
const load = (n) => parseHTML(readFileSync(new URL(`test/fixtures/${n}.html`, root), "utf8"));
const FIELDS = ["key", "href", "from", "subject", "preview", "body", "time", "images"];

function shape(items) {
  for (const it of items) {
    assert.deepEqual(Object.keys(it).sort(), [...FIELDS].sort());
    assert.ok(Array.isArray(it.images));
    assert.ok(it.href === "" || /^https:\/\//.test(it.href));
  }
}

test("threads: posts with /@user/post/ID, deduped, sidebar excluded", () => {
  const items = P.threads(load("threads"), "https://www.threads.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.threads.com/@demo_user/post/AAA111", "https://www.threads.com/@other_user/post/BBB222"]);
  const [a, b] = items;
  assert.equal(a.from, "demo_user");
  assert.equal(a.time, "3h");
  assert.equal(a.subject, "範例標題第一行");
  assert.equal(a.preview, "第二行內容，比較長的預覽文字。");
  assert.deepEqual(a.images, ["https://img.example.com/p1.jpg"]);
  assert.equal(b.subject, "只有一行");
  assert.equal(b.preview, "");
});

test("youtube: watch links only, shorts skipped, ids deduped", () => {
  const items = P.youtube(load("youtube"), "https://www.youtube.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.youtube.com/watch?v=abc123XYZ_-", "https://www.youtube.com/watch?v=def456", "https://www.youtube.com/watch?v=new789"]);
  const [a, b] = items;
  assert.equal(a.subject, "範例影片：如何煮飯");
  assert.equal(a.from, "範例頻道");
  assert.equal(a.time, "3 天前");
  assert.equal(a.preview, "12 萬次觀看 · 3 天前");
  assert.deepEqual(a.images, ["https://i.example.com/t1.jpg"]);
  assert.equal(b.from, "另一個頻道");
  assert.match(b.body, /影片說明文字/);
  const c = items[2];
  assert.equal(c.subject, "新版範例影片");
  assert.equal(c.from, "新版範例頻道");
  assert.equal(c.time, "1 天前");
  assert.equal(c.preview, "5.9萬次觀看");
  assert.deepEqual(c.images, ["https://i.example.com/t3.jpg"]);
});

test("facebook: feed articles with permalink, comments and linkless posts skipped", () => {
  const items = P.facebook(load("facebook"), "https://www.facebook.com/");
  shape(items);
  assert.equal(items.length, 4);
  const [a, b, c, d] = items;
  assert.equal(c.key, "https://www.facebook.com/photo/?fbid=555");
  assert.equal(c.from, "新版範例用戶");
  assert.equal(c.time, "");
  assert.equal(c.subject, "新版貼文第一行");
  assert.equal(c.preview, "新版貼文第二行");
  assert.deepEqual(c.images, ["https://img.example.com/fb2.jpg"]);
  assert.equal(d.href, "");
  assert.equal(d.from, "無連結範例社團");
  assert.equal(d.key, "無連結範例社團 只有標題的貼文 還有描述文字");
  assert.equal(d.subject, "只有標題的貼文");
  assert.equal(a.key, "https://www.facebook.com/demo.page/posts/pfbid0demo111");
  assert.equal(a.from, "範例粉專");
  assert.equal(a.time, "2 小時");
  assert.equal(a.subject, "今天的第一行公告");
  assert.equal(a.preview, "第二行說明文字");
  assert.deepEqual(a.images, ["https://img.example.com/fb1.jpg"]);
  assert.ok(!a.body.includes("留言內容"));
  assert.equal(b.key, "https://www.facebook.com/permalink.php?story_fbid=777&id=99");
  assert.equal(b.from, "範例使用者");
  assert.equal(b.subject, "沒有 message 屬性的內文");
});

test("instagram: articles with /p/ or /reel/ url", () => {
  const items = P.instagram(load("instagram"), "https://www.instagram.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.instagram.com/p/Cxyz123/", "https://www.instagram.com/reel/Rabc789/"]);
  const [a, b] = items;
  assert.equal(a.from, "demo_ig");
  assert.equal(a.time, "5 小時");
  assert.equal(a.subject, "貼文｜範例貼文說明");
  assert.deepEqual(a.images, ["https://img.example.com/ig1.jpg"]);
  assert.equal(b.subject, "Reel｜短片標題");
});

test("instagram: without article, climbs from time to the post container", () => {
  const items = P.instagram(load("instagram-noarticle"), "https://www.instagram.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.instagram.com/p/Dnew111/", "https://www.instagram.com/reel/Rnew222/"]);
  const [a, b] = items;
  assert.equal(a.from, "demo_one");
  assert.equal(a.time, "2 小時");
  assert.equal(a.subject, "貼文｜沒有 article 的貼文說明");
  assert.deepEqual(a.images, ["https://img.example.com/ig2.jpg"]);
  assert.equal(b.from, "demo_two");
  assert.equal(b.subject, "Reel｜第二篇說明");
});

test("104: job cards become inbox rows", () => {
  const items = P.job104(load("job104"), "https://www.104.com.tw/jobs/search/?keyword=demo");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.104.com.tw/job/7abc1", "https://www.104.com.tw/job/8def2", "https://www.104.com.tw/job/9xyz3"]);
  const [a, b, c] = items;
  assert.equal(a.from, "範例科技股份有限公司");
  assert.equal(a.subject, "範例前端工程師");
  assert.equal(a.time, "12/14 更新");
  assert.equal(a.preview, "台北市信義區・3年以上・大學・月薪 50,000~70,000元");
  assert.equal(b.from, "假名商行");
  assert.equal(b.time, "昨天");
  assert.equal(c.subject, "範例雲端維運工程師");
  assert.equal(c.time, "12/09");
});

test("bahamut: forum list rows", () => {
  const items = P.bahamut(load("bahamut"), "https://forum.gamer.com.tw/B.php?bsn=1");
  shape(items);
  assert.equal(items.length, 2);
  assert.equal(items[0].key, "https://forum.gamer.com.tw/C.php?bsn=1&snA=10");
  assert.equal(items[0].subject, "[討論] 範例討論串標題");
  assert.equal(items[0].from, "範例作者");
  assert.equal(items[0].time, "12:34");
  assert.match(items[0].preview, /12 \/ 345/);
  assert.equal(items[1].href, "https://forum.gamer.com.tw/C.php?bsn=1&snA=11");
});

test("parsers return an empty list when nothing matches", () => {
  const empty = parseHTML("<div><p>nothing</p></div>");
  for (const k of ["threads", "youtube", "facebook", "instagram", "bahamut", "job104", "x", "reddit"]) assert.deepEqual(P[k](empty, "https://example.com/"), []);
});

test("inbox ui writes site text with textContent only", () => {
  const src = readFileSync(new URL("src/inbox-ui.js", root), "utf8");
  assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML/);
});

test("social manifest group loads boot first and inbox files", () => {
  const m = JSON.parse(readFileSync(new URL("manifest.json", root), "utf8"));
  const g = m.content_scripts.find((c) => c.js.includes("src/sites/social.js"));
  assert.equal(g.js[0], "src/boot.js");
  assert.ok(g.css.includes("src/inbox.css"));
  assert.ok(g.js.indexOf("src/parsers/common.js") < g.js.indexOf("src/parsers/threads.js"));
  assert.ok(g.js.indexOf("src/inbox-ui.js") < g.js.indexOf("src/sites/social.js"));
  assert.match(m.version, /^\d+\.\d+\.\d+$/);
  assert.ok(g.matches.includes("https://www.104.com.tw/*"));
  assert.ok(g.js.indexOf("src/parsers/job104.js") < g.js.indexOf("src/inbox-ui.js"));
});

test("x: tweets with /status/ links, deduped, status page skipped", () => {
  const items = P.x(load("x"), "https://x.com/home");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://x.com/demo/status/111", "https://x.com/newdemo/status/999"]);
  const n = items[1];
  assert.equal(n.from, "新版用戶");
  assert.equal(n.time, "23 小時");
  assert.equal(n.subject, "新版推文內容第一行");
  assert.deepEqual(n.images, ["https://pbs.twimg.com/media/abc.jpg"]);
  const [a] = items;
  assert.equal(a.from, "範例用戶");
  assert.equal(a.time, "3小時");
  assert.equal(a.subject, "推文第一行");
  assert.equal(a.preview, "第二行內容");
  assert.deepEqual(a.images, ["https://pbs.example.com/m1.jpg"]);
  assert.equal(P.x(load("x"), "https://x.com/demo/status/111").length, 2);
});

test("reddit: shreddit-post and old.reddit rows, comment pages skipped", () => {
  const items = P.reddit(load("reddit"), "https://www.reddit.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://www.reddit.com/r/test/comments/abc/hello/", "https://www.reddit.com/r/old/comments/xyz/old_one/"]);
  const [a, b] = items;
  assert.equal(a.subject, "範例貼文標題");
  assert.equal(a.from, "r/test · u/demo");
  assert.match(a.body, /內文第一段/);
  assert.deepEqual(a.images, ["https://preview.example.com/p.jpg"]);
  assert.equal(b.subject, "舊版貼文");
  assert.equal(b.time, "5 小時前");
  assert.deepEqual(P.reddit(load("reddit"), "https://www.reddit.com/r/test/comments/abc/hello/").length, 1);
});

test("noise: follow/join buttons, sender suffix and trailing 0 are cleaned", () => {
  const { person, NOISE, item } = P.util;
  assert.equal(person("範例粉專 · 追蹤"), "範例粉專");
  for (const w of ["追蹤", "加入", "Follow", "Join", "0"]) assert.ok(NOISE.test(w), w);
  assert.equal(item({ key: "k", href: "", from: "a", lines: ["標題 0", "內文"] }).subject, "標題");
});


test("bahamut: home page news links become rows", () => {
  const items = P.bahamut(load("bahamut-home"), "https://www.gamer.com.tw/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["https://gnn.gamer.com.tw/detail.php?sn=316858", "https://gnn.gamer.com.tw/detail.php?sn=316843"]);
  assert.equal(items[0].from, "巴哈 GNN · 手機");
  assert.equal(items[0].subject, "《鬼滅之刃》手遊釋出宣傳影片");
});


test("reddit: thread page shows the post then its comments", () => {
  const items = P.reddit(load("reddit-thread"), "https://www.reddit.com/r/test/comments/abc/hello/");
  shape(items);
  assert.deepEqual(items.map((i) => i.key), ["post", "t1_a", "t1_b"]);
  assert.equal(items[0].subject, "討論串標題");
  assert.equal(items[1].from, "u/alice");
  assert.equal(items[1].subject, "第一則留言");
  assert.equal(items[1].time, "2 小時前");
  assert.equal(items[2].from, "\u21b3 u/bob");
});


test("facebook: comments are read from comment articles, deduped, post body skipped", () => {
  const items = P.facebookComments(load("facebook-comments"), "https://www.facebook.com/groups/1/permalink/2/");
  shape(items);
  assert.equal(items.length, 2);
  assert.equal(items[0].from, "游景翔");
  assert.equal(items[0].subject, "這個價格很合理");
  assert.equal(items[0].time, "21分鐘");
  assert.equal(items[1].from, "李預");
});

test("youtube: view count is never the sender", () => {
  const html = `<ytd-rich-item-renderer><yt-lockup-view-model>
    <a href="/watch?v=cnt111"><img src="https://i.example.com/c.jpg"></a>
    <yt-lockup-metadata-view-model><h3><a href="/watch?v=cnt111"><span>數字影片</span></a></h3>
      <button aria-label="前往頻道：真頻道"></button>
      <yt-content-metadata-view-model><div><span>13萬</span><span>次觀看</span><span>2 天前</span></div></yt-content-metadata-view-model>
    </yt-lockup-metadata-view-model></yt-lockup-view-model></ytd-rich-item-renderer>`;
  const [a] = P.youtube(parseHTML(html), "https://www.youtube.com/");
  assert.equal(a.from, "真頻道");
  assert.equal(a.time, "2 天前");
});

test("bahamut: thread page posts become rows", () => {
  const html = `<h1 class="c-post__header__title">【問題】範例討論</h1>
    <section class="c-section" id="post_1"><div class="c-post__header__author"><a class="floor">樓主</a><a class="username">甲</a></div>
      <div class="c-post__header__info"><a class="edittime" data-mtime="x">3 小時前 編輯</a></div>
      <div class="c-article__content"><div>第一段</div><img class="lazyload" data-src="https://p2.bahamut.com.tw/a.jpg"></div></section>
    <section class="c-section" id="post_2"><div class="c-post__header__author"><a class="floor">2 樓</a><a class="username">乙</a></div>
      <div class="c-article__content"><div>回應內容</div></div></section>`;
  const items = P.bahamut(parseHTML(html), "https://forum.gamer.com.tw/C.php?bsn=1&snA=2");
  shape(items);
  assert.equal(items.length, 2);
  assert.equal(items[0].from, "甲");
  assert.equal(items[0].subject, "【問題】範例討論");
  assert.equal(items[0].time, "3 小時前");
  assert.deepEqual(items[0].images, ["https://p2.bahamut.com.tw/a.jpg"]);
  assert.equal(items[1].subject, "RE: 【問題】範例討論");
  assert.equal(items[1].key, "https://forum.gamer.com.tw/C.php?bsn=1&snA=2#post_2");
});

test("bahamut: forum home board cards become rows", () => {
  const html = `<div data-rank="1"><a href="https://forum.gamer.com.tw/B.php?bsn=9"><img src="https://p2.bahamut.com.tw/b.jpg"></a>
    <a href="https://forum.gamer.com.tw/B.php?bsn=9"><h3>白銀之城</h3></a>
    <div><span><data value="475834">48萬</data></span><span>板主：某人</span></div>
    <a href="https://forum.gamer.com.tw/C.php?bsn=9&amp;snA=5"><h5>熱門文章標題</h5></a></div>`;
  const items = P.bahamut(parseHTML(html), "https://forum.gamer.com.tw/");
  shape(items);
  assert.equal(items.length, 1);
  assert.equal(items[0].from, "白銀之城");
  assert.equal(items[0].subject, "熱門文章標題");
  assert.equal(items[0].href, "https://forum.gamer.com.tw/C.php?bsn=9&snA=5");
  assert.match(items[0].preview, /板主：某人/);
});

test("x: ads skipped, video time and attribution dropped", () => {
  const html = `<article><a href="/ad/status/1">x</a><div>品牌</div><div>@brand</div><div>買買買</div><div>來自 brand.com 的廣告</div></article>
    <article><a href="/cat/status/2">x</a><div>貓</div><div>@cat</div><time>20 小時</time><div>明天見喵</div><div>Jon Doe</div><div>Jon Doe</div><div>00:00</div><div>42</div></article>`;
  const items = P.x(parseHTML(html), "https://x.com/home");
  assert.equal(items.length, 1);
  assert.equal(items[0].body, "明天見喵");
});

test("facebook: post permalink beats media links; group photo maps to the group post", () => {
  const html = `<div role="feed">
<div role="article" aria-posinset="1"><h3><a href="/page.a">Page A</a></h3><a href="/reel/111/">Reel</a><a href="/page.a/posts/pfbid0abc">2h</a><div data-ad-preview="message"><div>Post A text</div></div></div>
<div><span data-ad-rendering-role="profile_name"><a href="/grp">Group B</a></span><div data-ad-rendering-role="story_message"><div>Post B text</div></div><a href="/photo/?fbid=222&amp;set=gm.333&amp;idorvanity=444">photo</a><div data-ad-rendering-role="comment_button">Comment</div></div>
</div>`;
  const items = P.facebook(parseHTML(html), "https://www.facebook.com/");
  shape(items);
  assert.deepEqual(items.map((i) => i.href), ["https://www.facebook.com/page.a/posts/pfbid0abc", "https://www.facebook.com/groups/444/posts/333/"]);
});
