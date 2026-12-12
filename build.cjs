const {buildSync}=require('esbuild')
const opts={bundle:true,minifySyntax:true,legalComments:'eof'}
buildSync({...opts,define:{HEADLESS:'false',TESTING:'false'},entryPoints:['main.js'],outfile:'public/journey.js',target:'es2020',minify:true})
buildSync({...opts,define:{HEADLESS:'true',TESTING:'false'},entryPoints:['engine.js'],external:['three'],platform:'node',target:'node22',outfile:'engine.cjs'})

