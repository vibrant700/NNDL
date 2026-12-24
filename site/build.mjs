import {build} from 'esbuild'
import {copyFile, mkdir, writeFile, readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out='../docs/'
await mkdir(out+'assets',{recursive:true})
for(const name of ['newsreader','dm-sans']){
  const path='node_modules/@fontsource-variable/'+name+'/'
  for(const shape of name==='newsreader'?['normal','italic']:['normal']){
    await copyFile(path+'files/'+name+'-latin-standard-'+shape+'.woff2',out+'assets/'+name+'-'+shape+'.woff2')
  }
  await copyFile(path+'LICENSE',out+'assets/'+name+'-license.txt')
}
await copyFile('src/mark.svg',out+'mark.svg')
const page=await readFile('src/index.html','utf8')
for (const [file,label] of Object.entries({index:'Overview', playground:'Playground', methods:'Methods', results:'Results'})) {
  await writeFile(out+file+'.html',page.replace('Beyond the Plate · NNDL',label+' · Beyond the Plate').replace('<body>', '<body data-page="'+file+'">'))
}
await writeFile(out+'.nojekyll','')
await build({absWorkingDir:process.cwd(),entryPoints:['src/main.jsx'],bundle:true,minify:true,legalComments:'eof',outfile:out+'app.js',format:'iife',
  external:['./assets/*','assets/*'],target:['es2020'],define:{'process.env.NODE_ENV':'"production"'}})
const names=['react','react-dom','scheduler','lucide-react']
const licenses=await Promise.all(names.map(async name=>name+'\n'+(await readFile('node_modules/'+name+'/LICENSE','utf8'))))
await writeFile(out+'assets/licenses.txt',licenses.join('\n\n'))
console.log('Built docs/index.html')
