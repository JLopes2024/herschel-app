import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
const embed=(url)=>{
  let content=readFileSync('dist'+url,'utf8')
  for(const asset of readdirSync('dist/assets')){
    if(!/\.(webp|mp3)$/.test(asset))continue
    const mime=asset.endsWith('mp3')?'audio/mpeg':'image/webp'
    const data=readFileSync('dist/assets/'+asset).toString('base64')
    content=content.replaceAll('/assets/'+asset,()=> 'data:'+mime+';base64,'+data)
  }
  return content
}
const portable=html.replace(/<script [^>]*src="([^"]+)"><\/script>/,(_,url)=>'<script type="module">'+embed(url).replaceAll('</script','<\\/script')+'</script>')
  .replace(/<link rel="stylesheet" [^>]*href="([^"]+)">/,(_,url)=>'<style>'+embed(url)+'</style>')
writeFileSync('Alem-do-Visivel.html',portable)
