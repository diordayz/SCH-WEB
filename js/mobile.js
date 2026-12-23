// Phone view (700px and under): menu list and tabs, pop-out nav, and the three screens.
{
  const root=document.getElementById('m');
  const $=s=>root.querySelector(s);

  // tabs: [label, id]
  const tabs=[["All","all"],["Seasonal","seasonal"],["Vietnamese Coffee","viet"],["Iced Coffee","iced"],
    ["Matcha / Hojicha","matcha"],["Teas","teas"],["Baked Goods","baked"],["Merch","merch"]];

  // items: [name, price, image, tabs, style class from css/mobile.css]
  const items=[
    ["Viet Coffee","$5.50","viet-coffee","viet"],
    ["Sea Salt Foam Viet Coffee","$6.25","sea-salt-foam","viet","big"],
    ["Ceremonial Matcha","$6.75","ceremonial-matcha","matcha"],
    ["Iced Latte","$6.00","iced-latte","iced"],
    ["<i>Thai</i> Iced <i>Coffee&nbsp;&nbsp;</i>","$7.50","thai-iced-coffee","seasonal","full"],
    ["Lemon Frappé&nbsp;&nbsp;","$7.50","lemon-frappe","iced"],
    ["Mango Iced Tea","$4.75","mango-iced-tea","teas"],
    ["Frappés&nbsp;&nbsp;","$7.50","lemon-frappe",""],
    ["Pumpkin Spice Hojicha","$6.25","pumpkin-spice-hojicha","seasonal matcha","big"],
    ["Iced Americano","$4.00","iced-americano","iced","low"],
    ["Iced Milk Coffee","$6.00","iced-milk-coffee","viet","low"],
    ["Mint Iced Tea","$4.25","mint-iced-tea","teas","high"],
    ["Bánh Mì","$5.99","banh-mi","baked","high"],
    ["Muffin","$3.25","muffin","baked","small"],
    ["T-shirt","$30","t-shirt","merch","big tee"]
  ];

  const tabBar=$('.m-tabs'),grid=$('.m-grid');
  const filter=id=>{
    for(const b of tabBar.children)b.setAttribute('aria-pressed',b.dataset.tab===id);
    grid.innerHTML=items.filter(i=>id==='all'||i[3].split(' ').includes(id)).map(([name,price,img,,cls=''])=>
      `<li class="m-card ${cls}"><img src="assets/mobile/${img}.webp" alt=""><p><b>${name}</b><span>${price}</span></p></li>`).join('');
  };
  tabBar.innerHTML=tabs.map(([label,id])=>`<button type="button" data-tab="${id}">${label}</button>`).join('');
  tabBar.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    filter(b.dataset.tab);
    b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
  });

  // pop-out nav
  const pop=$('.m-pop'),burger=$('.m-burger');
  const setOpen=open=>{
    pop.classList.toggle('is-open',open);
    burger.setAttribute('aria-expanded',open);
    burger.setAttribute('aria-label',open?'Close menu':'Open menu');
  };
  burger.addEventListener('click',()=>setOpen(!pop.classList.contains('is-open')));
  document.addEventListener('click',e=>{if(!pop.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&pop.classList.contains('is-open')){setOpen(false);burger.focus()}
  });

  // screens follow the address: #menu, #about, anything else is home
  const phone=matchMedia('(max-width:700px)');
  const route=()=>{
    const id=location.hash.slice(1);
    root.dataset.view=id==='menu'||id==='about'?id:'home';
    setOpen(false);
    if(phone.matches)scrollTo({top:0,behavior:'instant'});
  };
  addEventListener('hashchange',route);

  filter('all');
  route();
}
