import json, re, sys, os
root = sys.argv[1]
src = open(os.path.join(root, 'js/chem-scenes.js'), encoding='utf-8').read()
have = set(re.findall(r'^S\.(c\w+)\s*=', src, re.M))
K = {
 'cStates': {'k': ['কঠিন', 'তরল', 'গ্যাস']},
 'cKinetic': {'v': ['তাপমাত্রা', -40, 160, 20, '°C']},
 'cShells': {'v': ['পারমাণবিক সংখ্যা', 1, 20, 11, '']},
 'cTable': {'k': ['ব্লক', 'পর্যায়', 'গ্রুপ']},
 'cRhyme': {'k': ['গ্রুপ ১', 'গ্রুপ ২', 'গ্রুপ ১৫', 'গ্রুপ ১৬']},
 'cBond': {'k': ['আয়নিক', 'সমযোজী']},
 'cMolar': {'v': ['আয়তন', 100, 1000, 250, 'mL']},
 'cTypes': {'k': ['সংযোজন', 'বিয়োজন', 'প্রতিস্থাপন', 'দহন']},
 'cLeChat': {'k': ['চাপ', 'তাপ', 'ঘনমাত্রা']},
 'cPH': {'v': ['pH', 0, 14, 7, '']},
 'cAlkane': {'k': ['অ্যালকেন', 'অ্যালকিন', 'অ্যালকাইন']},
}
chs, scenes, miss = [], {}, []
for i in range(1, 13):
    d = json.load(open(os.path.join(root, f'app-src/chem/ch{i:02d}.json'), encoding='utf-8'))
    for c in d['C']:
        s = c.get('s')
        if s and s not in have: miss.append(s)
        if s: scenes[s] = {**K.get(s, {}), 'tip': d['tips'].get(s, '')}
        if s and not d['tips'].get(s): miss.append('tip:' + s)
    chs.append({'n': d['n'], 'en': d['en'], 'C': d['C'], 'Q': d['Q']})
print('missing:', miss, 'unused:', have - set(scenes))
out = '/* রসায়ন: অধ্যায় আর চিত্রের তথ্য (app-src/chem/*.json থেকে তৈরি) */\nwindow.CHEM = ' + json.dumps({'subtitle': 'রসায়ন, নবম-দশম শ্রেণি', 'chapters': chs, 'scenes': scenes}, ensure_ascii=False, indent=1) + ';\n'
open(os.path.join(root, 'data/chem.js'), 'w', encoding='utf-8', newline='\n').write(out)
print(len(chs), 'chapters', sum(len(c['C']) for c in chs), 'topics', len(scenes), 'scenes')
