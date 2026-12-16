"""Extract the OWID series the dashboard uses into assets/owid.js.

Inputs (CC BY 4.0, Our World in Data):
  https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv
  https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv
Run: python3 extract_owid.py owid-co2-data.csv owid-energy-data.csv > ../assets/owid.js
"""
import csv, json, sys

M = {'United Arab Emirates': 'UAE', 'Saudi Arabia': 'SAU', 'Qatar': 'QAT', 'Kazakhstan': 'KAZ',
     'Uzbekistan': 'UZB', 'Turkey': 'TUR', 'India': 'IND', 'Iraq': 'IRQ', 'World': 'WLD'}
out = {k: {'ghg': {}, 'co2pc': None, 'ghgpc': None, 'lc': None, 're': None, 'ci': None} for k in M.values()}
for r in csv.DictReader(open(sys.argv[1])):
    c = M.get(r['country'])
    if not c:
        continue
    y = int(r['year'])
    if (y == 1990 or y >= 2000) and r['total_ghg_excluding_lucf']:
        out[c]['ghg'][y] = round(float(r['total_ghg_excluding_lucf']), 1)
    if r['co2_per_capita']:
        out[c]['co2pc'] = (y, round(float(r['co2_per_capita']), 1))
    if r['ghg_excluding_lucf_per_capita']:
        out[c]['ghgpc'] = (y, round(float(r['ghg_excluding_lucf_per_capita']), 1))
for r in csv.DictReader(open(sys.argv[2])):
    c = M.get(r['country'])
    if not c:
        continue
    y = int(r['year'])
    for k, f in [('lc', 'low_carbon_share_elec'), ('re', 'renewables_share_elec'), ('ci', 'carbon_intensity_elec')]:
        if r[f]:
            out[c][k] = (y, round(float(r[f]), 1))
print('window.EI_OWID=' + json.dumps(out, separators=(',', ':')) + ';')
