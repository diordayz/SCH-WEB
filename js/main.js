{
  const menu=[
    ["CÀ PHÊ",[
      ["Cà phê sữa đá","Phin coffee, condensed milk, ice","$5.50"],
      ["Bạc xỉu","Milk-forward, a whisper of coffee","$5.75"],
      ["Cà phê muối","Salted cream over black phin coffee","$6.25"],
      ["Cà phê đen","Straight phin, hot or iced","$4.50"]]],
    ["MATCHA & TEA",[
      ["Ceremonial matcha latte","Whisked to order, oat or whole milk","$6.50"],
      ["Coconut matcha","Matcha over coconut cream","$6.75"],
      ["Jasmine milk tea","Floral, lightly sweet","$5.50"],
      ["Lotus tea","Hot pot for one","$4.75"]]],
    ["BAKED DAILY",[
      ["Pandan croissant","Laminated, pandan custard","$4.75"],
      ["Bánh mì","Pâté, pickled carrot, cilantro","$9.50"],
      ["Coffee banana bread","A thick slice, toasted","$4.25"],
      ["Sesame cookie","Brown butter, black sesame","$3.25"]]]
  ];
  document.getElementById('cols').innerHTML=menu.map(([h,items])=>
    `<div><h3>${h}</h3>${items.map(([n,d,p])=>`<div class="item"><b>${n}</b><i>${p}</i><small>${d}</small></div>`).join('')}</div>`).join('');
}
