// Adapted from KAVANAH ContractCheck (3556837).
// https://github.com/24021368-DucAnh/kavanah-contractcheck/blob/35568370ea4a2232ce1f5632daa705f81d889272/site/assets/js/contract-check-v7.js
(function (root) {
  "use strict";

  function quote(block,focus){
 let start=0;
 if(block.length>430){
  start=Math.max(0,focus.index-130);
  if(focus.index+focus[0].length>start+430)start=Math.max(0,focus.index+focus[0].length-430);
  start=Math.min(start,block.length-430);
 }
 const excerpt=block.slice(start,start+430).trim();
 return (start?"…":"")+excerpt+(start+430<block.length?"…":"");
}

  if (typeof module !== "undefined" && module.exports) module.exports = { quote };
  else root.KavanahContractExcerpt = { quote };
})(typeof globalThis !== "undefined" ? globalThis : this);
