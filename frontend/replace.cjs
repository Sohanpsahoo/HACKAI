const fs = require('fs');
const path = require('path');
function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) { 
      results.push(file);
    }
  });
  return results;
}
const files = walk('./src');
let changed = 0;
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  let newContent = content.replace(/'http:\/\/localhost:5000(.*?)'/g, '`\\${import.meta.env.VITE_API_URL}$1`');
  newContent = newContent.replace(/\"http:\/\/localhost:5000(.*?)\"/g, '`\\${import.meta.env.VITE_API_URL}$1`');
  
  newContent = newContent.replace(/'http:\/\/localhost:5001(.*?)'/g, '`\\${import.meta.env.VITE_AI_URL}$1`');
  newContent = newContent.replace(/\"http:\/\/localhost:5001(.*?)\"/g, '`\\${import.meta.env.VITE_AI_URL}$1`');
  
  // also check without quotes
  newContent = newContent.replace(/http:\/\/localhost:5000/g, '\\${import.meta.env.VITE_API_URL}');
  newContent = newContent.replace(/http:\/\/localhost:5001/g, '\\${import.meta.env.VITE_AI_URL}');

  if (content !== newContent) {
    fs.writeFileSync(f, newContent);
    console.log('Updated ' + f);
    changed++;
  }
});
console.log('Modified ' + changed + ' files');
