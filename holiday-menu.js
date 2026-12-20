/* Optional: include <script defer src="holiday-menu.js"></script> in existing index.html.
   Adds links to new movies without modifying the original game's code or quizzes. */
(() => {
  const box=document.createElement('section');
  box.setAttribute('aria-label','New movie quizzes');
  box.style.cssText='font:16px system-ui;max-width:660px;margin:22px auto;padding:18px;border-radius:18px;background:#163b38;color:white;text-align:center;border:2px solid #eac978;box-shadow:0 9px 20px #0003';
  box.innerHTML='<div style="font-weight:800;font-size:1.25rem;color:#ffd992;margin-bottom:12px">🎄🍷🥃 Two New Movie Rounds! 🎬</div><a href="home-alone-2.html" style="display:block;background:#f8da91;color:#1c312b;padding:13px;margin:9px 0;border-radius:12px;font-weight:800;text-decoration:none">🏨 Play Home Alone 2: Lost in New York</a><a href="christmas-vacation.html" style="display:block;background:#c9efdf;color:#18332b;padding:13px;margin:9px 0;border-radius:12px;font-weight:800;text-decoration:none">🎄 Play Christmas Vacation</a><p style="font-size:.85rem;margin:9px 0 0;color:#e2e4d8">Die Hard and the Practice Round stay just as they are. 🏆</p>';
  const point=document.querySelector('main');
  if(point && point.parentNode)point.parentNode.insertBefore(box,point);
  else document.body.prepend(box);
})();
