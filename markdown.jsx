import * as React from 'react'
import {marked} from 'marked'

// Render an allowlist of elements. Untrusted HTML stays text and remote images never load.
function content(tokens){
  return tokens.map((t,i)=>{
    const children=()=>t.tokens?content(t.tokens):t.text
    switch(t.type){
      case 'space':return null
      case 'heading':return React.createElement('h'+Math.min(6,t.depth+1),{key:i},children())
      case 'paragraph':return <p key={i}>{children()}</p>
      case 'strong':case 'em':case 'del':return React.createElement(t.type,{key:i},children())
      case 'br':return <br key={i}/>
      case 'hr':return <hr key={i}/>
      case 'blockquote':return <blockquote key={i}>{children()}</blockquote>
      case 'code':return <pre tabIndex={0} key={i}><code>{t.text}</code></pre>
      case 'codespan':return <code key={i}>{t.text}</code>
      case 'list':return React.createElement(t.ordered?'ol':'ul',{key:i,start:t.ordered?t.start:undefined},
        t.items.map((item,j)=><li key={j}>{item.task?(item.checked?'☑ ':'☐ '):null}{content(item.tokens)}</li>))
      case 'table':{
        const row=(cells,Tag)=><>{cells.map((c,j)=><Tag key={j} style={{textAlign:t.align[j]||'left'}}>{content(c.tokens)}</Tag>)}</>
        return <div className="go-table" key={i} tabIndex={0}><table><thead><tr>{row(t.header,'th')}</tr></thead>
          <tbody>{t.rows.map((r,j)=><tr key={j}>{row(r,'td')}</tr>)}</tbody></table></div>
      }
      case 'link':return /^https?:\/\//i.test(t.href)?<a key={i} href={t.href} target="_blank" rel="noreferrer noopener">{children()}</a>:<React.Fragment key={i}>{children()}</React.Fragment>
      case 'text':return <React.Fragment key={i}>{children()}</React.Fragment>
      default:return t.text??t.raw
    }
  })
}
export const Markdown=React.memo(function Markdown({text}){
  try{return <div className="go-md">{content(marked.lexer(text,{gfm:true,breaks:true}))}</div>}
  catch{return <div className="pre">{text}</div>}
})
