import{r as t,j as s}from"./app-react.js";
import{u as G,C as $,a as z,b as A,c as P,F as j,S as F,I as T,B as g,E as J}from"./app-book.js";
import{d as U}from"./app-cert.js";
import{l as W}from"./app-quranData.js";
import{E as Y,X as Z,L as ee,D as ae,h as te}from"./app-icons.js";

/* صفحة الآيات MP3 — بنفس شكل القديم بالظبط:
   السورة · من آية / إلى آية · الآيات المختارة (شرائح وكل واحدة عليها × للاستثناء)
   · القارئ · إنشاء ملف MP3. ومفيش صورة مصحف في الكارت.
   تحتهم زرار صغير «اختار من المصحف» بيفتح صفحة المصحف full-screen للاختيار. */
const READERS=[{id:"Minshawy_Teacher_128kbps",name:"محمد صديق المنشاوي (المصحف المعلم)"}];
const pad=(l,c=3)=>String(l).padStart(c,"0");
const IMG=p=>"https://cdn.jsdelivr.net/gh/tarekeldeeb/madina_images@w1024/w1024_page"+pad(p)+".png";
const num=v=>String(v);

function AyatMp3(){
  const toast=G();
  const[surahs,setSurahs]=t.useState([]);
  const[pages,setPages]=t.useState(null);
  const[viewer,setViewer]=t.useState(false);
  const[lastPg,setLastPg]=t.useState(1);
  const[surah,setSurah]=t.useState(1);
  const[from,setFrom]=t.useState("1");
  const[to,setTo]=t.useState("7");
  const[reader,setReader]=t.useState(READERS[0].id);
  const[excl,setExcl]=t.useState([]);
  const[busy,setBusy]=t.useState(false);
  const[done,setDone]=t.useState(0);
  const[url,setUrl]=t.useState(null);
  const[blob,setBlob]=t.useState(null);

  t.useEffect(()=>{W().then(setSurahs).catch(()=>setSurahs([]))},[]);
  t.useEffect(()=>{fetch("./quran-pages.json").then(r=>r.json()).then(setPages).catch(()=>setPages(null))},[]);
  t.useEffect(()=>()=>{url&&URL.revokeObjectURL(url)},[url]);

  const S=surahs.find(x=>x.n===surah);
  const maxAyah=S?S.ayahs.length:7;
  const nameOf=n=>{const x=surahs.find(e=>e.n===n);return x?x.name:"سورة "+n};

  const a1=Math.max(1,Math.min(Number(from)||1,maxAyah));
  const a2=Math.max(a1,Math.min(Number(to)||a1,maxAyah));
  const rangeAyahs=[];
  for(let a=a1;a<=a2;a++) rangeAyahs.push(a);
  const kept=rangeAyahs.filter(a=>excl.indexOf(a)<0);

  /* صفحة المصحف full-screen: صورة الصفحة + مداها، وتلمس المدى يحدد السورة والآيات */
  t.useEffect(()=>{
    if(!viewer) return;
    var cur=lastPg;
    var wrap=document.createElement("div");
    wrap.setAttribute("style","position:fixed;inset:0;z-index:2147483000;background:#1a140c;overflow:auto;-webkit-overflow-scrolling:touch;padding:52px 12px 20px");
    var bar=document.createElement("div");
    bar.setAttribute("style","position:fixed;top:8px;left:8px;right:8px;z-index:2147483001;display:flex;align-items:center;gap:8px;direction:rtl");
    var close=document.createElement("button");
    close.type="button"; close.textContent="إغلاق ✕";
    close.setAttribute("style","padding:6px 12px;border-radius:9999px;border:1px solid #c9a227;background:#c9a227;color:#fffdf8;font-size:12.5px;font-weight:600;font-family:inherit");
    close.onclick=function(){setViewer(false)};
    var inp=document.createElement("input");
    inp.type="number"; inp.min=1; inp.max=604; inp.value=String(cur);
    inp.setAttribute("style","width:74px;height:34px;border-radius:9999px;border:1px solid #c9a227;background:#fffdf8;color:#3a2f22;font-size:13px;text-align:center;font-family:inherit");
    var prev=document.createElement("button"), next=document.createElement("button");
    prev.type=next.type="button"; prev.textContent="›"; next.textContent="‹";
    [prev,next].forEach(function(b){b.setAttribute("style","width:34px;height:34px;border-radius:9999px;border:1px solid #c9a227;background:#fffdf8;color:#3a2f22;font-size:16px;font-family:inherit")});
    var imgBox=document.createElement("div");
    imgBox.setAttribute("style","max-width:560px;margin:0 auto 12px");
    var list=document.createElement("div");
    list.setAttribute("style","max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:8px;direction:rtl");

    function render(){
      inp.value=String(cur);
      imgBox.innerHTML="";
      var im=document.createElement("img");
      im.alt="صفحة "+cur;
      im.setAttribute("style","width:100%;height:auto;border-radius:10px;background:#fff;display:block");
      im.onerror=function(){
        imgBox.innerHTML="";
        var n=document.createElement("div");
        n.textContent="الصورة مش متاحة";
        n.setAttribute("style","color:#e8dcc0;border:1px dashed #6b5c3a;border-radius:10px;padding:18px;text-align:center;font-size:13px");
        imgBox.appendChild(n);
      };
      im.src=IMG(cur);
      imgBox.appendChild(im);
      list.innerHTML="";
      var rs=(pages&&pages[String(cur)])||[];
      if(!rs.length){
        var e=document.createElement("div");
        e.textContent="مفيش بيانات للصفحة دي";
        e.setAttribute("style","color:#e8dcc0;font-size:13px;text-align:center;padding:10px");
        list.appendChild(e);
        return;
      }
      rs.forEach(function(r){
        var b=document.createElement("button");
        b.type="button";
        b.textContent=nameOf(r[0])+" · من آية "+r[1]+" إلى آية "+r[2];
        b.setAttribute("style","width:100%;padding:11px 12px;border-radius:12px;border:1px solid #c9a227;background:#fffdf8;color:#3a2f22;font-size:13px;font-weight:600;font-family:inherit;text-align:right");
        b.onclick=function(){
          setSurah(r[0]); setFrom(String(r[1])); setTo(String(r[2])); setExcl([]); setLastPg(cur); setViewer(false);
        };
        list.appendChild(b);
      });
    }
    function go(delta){
      var v=cur+delta;
      if(v<1||v>604) return;
      cur=v; render();
    }
    prev.onclick=function(){go(-1)};
    next.onclick=function(){go(1)};
    inp.onchange=function(){var v=Number(inp.value); if(v>=1&&v<=604){cur=v; render();} else inp.value=String(cur);};

    bar.appendChild(close); bar.appendChild(inp); bar.appendChild(prev); bar.appendChild(next);
    wrap.appendChild(imgBox); wrap.appendChild(list);
    document.body.appendChild(wrap); document.body.appendChild(bar);
    var prevOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    render();
    return function(){document.body.style.overflow=prevOverflow; wrap.remove(); bar.remove()};
  },[viewer,pages,surahs,lastPg]);

  function toggle(a){
    setExcl(prev=>prev.indexOf(a)<0?prev.concat([a]):prev.filter(v=>v!==a));
  }
  function keys(){
    const out=[];
    for(const a of kept) out.push(pad(surah)+pad(a));
    return out;
  }
  async function build(){
    const list=keys();
    if(!list.length) return toast.error("اختر الآيات الأول");
    if(busy) return;
    setBusy(true);setDone(0);setUrl(null);setBlob(null);
    try{
      const parts=[];
      for(let i=0;i<list.length;i++){
        const res=await fetch("https://everyayah.com/data/"+reader+"/"+list[i]+".mp3");
        if(!res.ok) throw new Error("audio");
        parts.push(await res.arrayBuffer());
        setDone(i+1);
      }
      const b=new Blob(parts,{type:"audio/mpeg"});
      setBlob(b);setUrl(URL.createObjectURL(b));
      toast.success("تم إنشاء ملف MP3");
    }catch(e){
      toast.error("تعذّر تحميل التلاوة. اتأكد من الإنترنت وجرب تاني.");
    }finally{setBusy(false)}
  }
  const fname=()=>"آيات-"+nameOf(surah).replace(/سُورَةُ\s*/g,"")+"-"+num(a1)+"-"+num(a2)+".mp3";
  async function share(){
    if(!blob) return;
    const file=new File([blob],fname(),{type:"audio/mpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],title:"آيات"});return}catch(e){}
    }
    U(blob,fname());
  }

  const chipStyle=off=>({fontSize:11.5,lineHeight:1.5,padding:"3px 9px",minHeight:0,borderRadius:9999,border:off?"1px dashed #d8cdb8":"1px solid #c9a227",background:off?"#fffdf8":"#f7efdc",color:off?"#8a7f70":"#3a2f22",fontWeight:off?400:600,textDecoration:off?"line-through":"none"});

  return s.jsxs("div",{className:"space-y-4",children:[
    s.jsxs($,{className:"card-shadow",children:[
      s.jsxs(P,{className:"space-y-3",children:[
        s.jsx(j,{label:"السورة",children:s.jsxs(F,{value:String(surah),onValueChange:e=>{setSurah(Number(e));setFrom("1");setTo("7");setExcl([])},children:[surahs.length===0&&s.jsx("option",{value:"1",children:"…"}),surahs.map(e=>s.jsx("option",{value:e.n,children:e.name},e.n))]})}),
        s.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[
          s.jsx(j,{label:"من آية",children:s.jsx(T,{type:"number",min:1,max:maxAyah,value:from,onChange:e=>setFrom(e.target.value)})}),
          s.jsx(j,{label:"إلى آية",children:s.jsx(T,{type:"number",min:1,max:maxAyah,value:to,onChange:e=>setTo(e.target.value)})})
        ]}),
        s.jsxs("div",{children:[
          s.jsxs("div",{style:{fontSize:12.5,color:"#7a7166",marginBottom:6},children:["الآيات المختارة (",num(kept.length),")"]}),
          s.jsx("div",{style:{display:"flex",flexWrap:"wrap",gap:6,maxHeight:150,overflowY:"auto",border:"1px solid #e6dcc6",borderRadius:10,padding:8,background:"#fffdf8"},children:rangeAyahs.map(a=>{
            const off=excl.indexOf(a)>=0;
            return s.jsx("button",{type:"button",onClick:()=>toggle(a),title:off?"إرجاع الآية":"استثناء الآية",style:chipStyle(off),children:["الآية ",num(a)," ",off?"↺":"×"]},a);
          })})
        ]}),
        s.jsx(j,{label:"القارئ",children:s.jsx("select",{value:reader,onChange:e=>setReader(e.target.value),dir:"rtl",style:{width:"100%",height:38,minHeight:0,borderRadius:10,border:"1px solid #e6dcc6",background:"#fffdf8",color:"#3a2f22",fontSize:12.5,paddingInline:10,fontFamily:"inherit",textAlign:"right"},children:READERS.map(e=>s.jsx("option",{value:e.id,children:e.name},e.id))})}),
        s.jsxs(g,{onClick:build,disabled:busy||!kept.length,className:"w-full",children:[busy?s.jsx(ee,{className:"size-4 animate-spin"}):null,"إنشاء ملف MP٣"]}),
        busy?s.jsxs("div",{style:{fontSize:11.5,color:"#7a5b17",textAlign:"center"},children:["جاري تجهيز ",num(done)," من ",num(kept.length)]}):null,
        url?s.jsx("audio",{src:url,controls:!0,className:"w-full"}):null,
        blob?s.jsxs("div",{className:"flex gap-2",children:[
          s.jsxs(g,{variant:"outline",size:"sm",onClick:()=>U(blob,fname()),className:"flex-1",children:[s.jsx(ae,{className:"size-4"})," تنزيل"]}),
          s.jsxs(g,{variant:"outline",size:"sm",onClick:share,className:"flex-1",children:[s.jsx(te,{className:"size-4"})," مشاركة"]})
        ]}):null,
        s.jsx("button",{type:"button",onClick:()=>setViewer(true),style:{width:"100%",background:"transparent",border:0,padding:"6px 0",fontSize:12,color:"#7a5b17",fontFamily:"inherit",cursor:"pointer"},children:"اختار من المصحف"})
      ]})
    ]})
  ]});
}

export{AyatMp3 as AyatMp3};
