const fs = require('fs');
const path = require('path');

const walk = (dir) => {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            results.push(file);
        }
    });
    return results;
};

const replacements = [
    { regex: /\brounded-3xl\b/g, replacement: "rounded-xl" },
    { regex: /\brounded-2xl\b/g, replacement: "rounded-xl" },
    { regex: /\btext-3xl\b/g, replacement: "text-2xl" },
    { regex: /\btext-2xl\b/g, replacement: "text-xl" },
    { regex: /\btext-xl\b/g, replacement: "text-lg" },
    { regex: /\btext-lg\b/g, replacement: "text-base" },
    { regex: /\btext-base\b/g, replacement: "text-sm" },
    { regex: /\btext-sm\b/g, replacement: "text-xs" },
    { regex: /\btext-xs\b/g, replacement: "text-[10px]" },
    { regex: /text-\[10px\](?!.*text-\[10px\])/g, replacement: "text-[9px]" }, // Careful with this
    // Also decrease common paddings
    { regex: /\bp-8\b/g, replacement: "p-6" },
    { regex: /\bp-6\b/g, replacement: "p-4" },
    { regex: /\bp-5\b/g, replacement: "p-4" },
    { regex: /\bpx-6 py-4\b/g, replacement: "px-4 py-3" }
];

const dirs = ['./app/(app)', './components'];
let modifiedCount = 0;

dirs.forEach(dir => {
    if (!fs.existsSync(dir)) return;
    const files = walk(dir);
    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf8');
        let modified = false;
        
        // Custom careful text-[10px] logic
        if (content.includes('text-[10px]')) {
            content = content.replace(/\btext-\[10px\]\b/g, 'text-[9px]');
            modified = true;
        }

        replacements.forEach(({regex, replacement}) => {
            if (regex.toString() === '/text-\\[10px\\](?!.*text-\\[10px\\])/g') return; // skipped, handled manually
            
            if (regex.test(content)) {
                content = content.replace(regex, replacement);
                modified = true;
            }
        });

        if (modified) {
            fs.writeFileSync(file, content, 'utf8');
            modifiedCount++;
            console.log(`Updated ${file}`);
        }
    });
});

console.log(`Finished updating ${modifiedCount} files.`);
