/* Environmental Intelligence: content layer.
   Ratings are provisional OW judgement built from the public sources in EI.sources.
   Every number shown in the UI carries a source key (src) and a data year. */
window.EI = (function () {
  const sources = {
    owid_ghg: { label: 'Our World in Data, GHG emissions excl. land use (Jones et al.)', url: 'https://github.com/owid/co2-data', lic: 'CC BY 4.0' },
    owid_power: { label: 'Our World in Data energy data (Ember, Energy Institute)', url: 'https://github.com/owid/energy-data', lic: 'CC BY 4.0' },
    uae_ndc: { label: 'UAE third NDC (NDC 3.0), UNFCCC, Nov 2024', url: 'https://unfccc.int/sites/default/files/2024-11/UAE-NDC3.0.pdf' },
    uae_35: { label: 'WAM: UAE raises clean energy target to 35% by 2031, Nov 2026', url: 'https://www.wam.ae/en/article/c3fmbop-uae-raises-clean-energy-target-35-2031-minister' },
    uae_water: { label: 'The National: UAE to more than double strategic water reserves by 2028, 7 Dec 2026', url: 'https://thenationalnews.com/news/uae/2026/12/07/uae-to-more-than-double-strategic-water-reserves-by-2028' },
    tur_ndc: { label: 'Türkiye second NDC (NDC 3.0): 643 MtCO2e in 2035', url: 'https://www.iklim.gov.tr/en/turkiye-submits-its-second-nationally-determined-contribution-to-the-united-nations-news-4640' },
    tur_cat: { label: 'Climate Action Tracker, Türkiye 2035 NDC', url: 'https://climateactiontracker.org/countries/turkey/2035-ndcs/' },
    sau_ndc: { label: 'Saudi Arabia second NDC, UNFCCC, Dec 2025', url: 'https://unfccc.int/sites/default/files/2026-01/2nd%20KSA%20NDC%20Document%20Final%20Document%20%2828122025%29_DNA.pdf' },
    sau_argus: { label: 'Argus: Saudi Arabia targets net GHG cuts of 335 Mt/yr by 2040', url: 'https://www.argusmedia.com/en/news-and-insights/latest-market-news/2772413-saudi-arabia-targets-net-ghg-cuts-of-335mn-t-yr-by-2040' },
    ind_50: { label: 'PIB, Ministry of Power: 50% non-fossil capacity reached', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2183866' },
    cbam: { label: 'European Commission CBAM certificate timetable (via SteelOrbis)', url: 'https://www.steelorbis.com/steel-news/latest-news/european-commission-outlines-cbam-certificate-purchase-and-surrender-timetable-1493680.htm' },
    cop31: { label: 'UNFCCC: COP31 outcome statement, Nov 2026', url: 'https://unfccc.int/node/665908' },
    brent: { label: 'Oilprice.com: Brent breaks below USD 90, 8 Dec 2026', url: 'https://oilprice.com/Energy/Crude-Oil/Brent-Breaks-Below-90-as-the-2027-Demand-Outlook-Darkens.html' },
    hormuz: { label: 'Lloyd\'s List Intelligence: Strait of Hormuz brief, 3 Dec 2026', url: 'https://www.lloydslistintelligence.com/resources/blog/strait-of-hormuz-brief-03-december-2026' },
    hormuz_aj: { label: 'Al Jazeera: why attacks are intensifying in the Strait of Hormuz, 4 Dec 2026', url: 'https://www.aljazeera.com/news/2026/12/4/why-are-attacks-intensifying-in-the-strait-of-hormuz-and-whats-next' },
    uae_desal: { label: 'Zawya: UAE plans desalination plants outside the Strait of Hormuz', url: 'https://zawya.com/en/projects/utilities/uae-plans-more-desalination-plants-outside-strait-of-hormuz-to-strengthen-water-security-2544572' },
    ind_ccts: { label: 'E&E News: India\'s new carbon market', url: 'https://www.eenews.net/articles/indias-new-carbon-market-aims-for-large-impact-on-emissions-globally' },
    uae_mangrove: { label: 'Gulf News: UAE reaches 51% of target to plant 100 million mangroves by 2030', url: 'https://gulfnews.com/uae/environment/uae-reaches-51-of-target-to-plant-100-million-mangrove-trees-by-2030-1.500648706' },
    uae_waste: { label: 'Khaleej Times: UAE targets 80% waste diversion from landfill by 2031', url: 'https://www.khaleejtimes.com/uae/uae-targets-80-waste-diversion-landfill-2031-textile-recycling' },
    uae_wss: { label: 'UAE Government portal: UAE Water Security Strategy 2036', url: 'https://u.ae/en/about-the-uae/strategies-initiatives-and-awards/strategies-plans-and-visions/environment-and-energy/the-uae-water-security-strategy-2036' },
    sau_188: { label: 'MEES: Saudi renewable capacity reaches 18.8 GW, 7 Aug 2026', url: 'https://www.mees.com/2026/8/7/news-in-brief/saudi-renewable-capacity-reaches-188gw/ab88da50-925d-11f1-819d-1dd6c6b487a2' },
    sau_sgi: { label: 'Saudi Green Initiative: targets', url: 'https://sgi.gov.sa/about-sgi/sgi-targets/protecting-land-and-sea/' },
    sau_sgi_pa: { label: 'TV BRICS: 18.1% of land and 6.48% of sea recognised as protected (NCW figures)', url: 'https://tvbrics.com/en/news/18-10-of-the-country-s-land-and-6-48-of-its-marine-environment-are-recognised-as-protected-areas-in-/' },
    qat_ndc: { label: 'Qatar NDC 3.0, UNFCCC, Nov 2025: 42 MtCO2e cut by 2040 from 2019', url: 'https://unfccc.int/sites/default/files/2025-11/Qatar%20NDC%203.0.pdf' },
    kaz_ndc: { label: 'Kazakhstan NDC 3.0, UNFCCC, Nov 2025 (1990: about 385 Mt; 2023: 349.2 Mt)', url: 'https://www.unfccc.int/sites/default/files/2025-11/NDC_Kazakhstan%203.0%20eng.pdf' },
    uzb_ndc: { label: 'Uzbekistan third NDC, UNFCCC, Nov 2025', url: 'https://unfccc.int/sites/default/files/2025-11/Uzbekistan%20Third%20NDC.pdf' },
    ind_ndc: { label: 'PM India: Cabinet approves India\'s NDC 2031-2035, 25 Mar 2026', url: 'https://www.pmindia.gov.in/en/news_updates/cabinet-approves-indias-nationally-determined-contribution-2031-2035-to-be-communicated-to-the-united-nations-framework-convention-on-climate-change/' },
    ind_ncap: { label: 'CREA: Tracing the Hazy Air 2026, NCAP progress report', url: 'https://energyandcleanair.org/publication/2026-progress-report-on-national-clean-air-programme/' },
    irq_ndc: { label: 'UNDP: Iraq launches the updated NDC (submitted Nov 2025)', url: 'https://www.undp.org/arab-states/press-releases/iraq-launches-updated-nationally-determined-contribution' },
    tur_cbam: { label: 'Fastmarkets: Türkiye faces a potential EUR 1.7bn CBAM bill, Nov 2026', url: 'https://www.fastmarkets.com/insights/turkiye-is-well-placed-for-cbam-despite-a-potential-e1-7bn-bill/' },
    ndcreg: { label: 'UNFCCC NDC registry (national NDC documents)', url: 'https://unfccc.int/NDCREG' },
    judgement: { label: 'OW desk judgement (marked J): provisional, evidence line to be added by the weekly agent', url: '' }
  };

  const areas = [
    { id: 'T1', short: 'Mitigation', name: 'Climate mitigation', tag: 'green' },
    { id: 'T2', short: 'Adaptation', name: 'Adaptation', tag: 'green' },
    { id: 'T3', short: 'Nature', name: 'Nature and oceans', tag: 'green' },
    { id: 'T4', short: 'Land', name: 'Land, desertification and drought', tag: 'green' },
    { id: 'T5', short: 'Circular', name: 'Circular economy', tag: 'green' },
    { id: 'T6', short: 'Air', name: 'Air quality', tag: 'air' },
    { id: 'T7', short: 'Water', name: 'Water resources', tag: 'water' }
  ];
  const enablers = ['Regulation', 'Finance', 'Talent', 'Cooperation', 'Data and MRV', 'Science and innovation'];

  /* Status codes: A ambition gap (no or weak target), D delivery gap (off track), O on track; t = thin data */
  /* Area rows: [target, progress, peers, source key, evidence]. Evidence 'J' = desk judgement or a desk search that found no
     quantified target (shown with a J mark); otherwise the rating rests on the cited document. */
  const countries = [
    {
      id: 'UAE', name: 'UAE', kind: 'Client', peer: 'SAU', grid: 'D,A,O,A,Dt,A,D',
      headline: 'Strongest targets in the Gulf: the NDC cuts from 196 Mt in 2019 to 104 Mt by 2035, yet independent data show emissions still rising.',
      target: { type: 'abs', base: 2019, year: 2035, cut: 0.47, label: '47% below 2019 by 2035 (196.3 to 103.5 MtCO2e, NDC 3.0)', src: 'uae_ndc', inv: { baseVal: 196.3, targetVal: 103.5 } },
      powerGoal: { text: '35% clean energy by 2031 (raised Nov 2026)', basis: 'clean energy mix, not stated as generation share', src: 'uae_35' },
      areas: [
        ['47% below 2019 by 2035 (103.5 Mt); net zero 2050', 'OWID series: 260 Mt in 2024, up 8% on 2019 (indicative; national inventory not yet published for 2024)', 'Ahead of Saudi (net zero 2060) and Qatar (no net zero year)', 'uae_ndc'],
        ['No quantified national resilience target for heat or coast found', 'Adaptation programme exists; strategic water reserves to double by 2028', 'Same gap in Saudi Arabia and Qatar', 'uae_ndc', 'J'],
        ['100m mangroves by 2030', '51% of the target planted (reported 2026)', 'Ahead of Gulf peers on blue carbon', 'uae_mangrove'],
        ['No national land degradation target found', 'Restoration is project by project', 'Saudi Arabia has a 10bn tree goal', 'uae_ndc', 'J'],
        ['80% landfill diversion by 2031 (50% by 2025)', 'No national diversion rate published for 2025', 'Saudi Arabia and Qatar also lack published rates', 'uae_waste'],
        ['No PM2.5 reduction target found', 'Good monitoring in Abu Dhabi and Dubai', 'Common Gulf gap; dust limits what targets can achieve', 'uae_ndc', 'J'],
        ['Cut total water demand 21% by 2036 (Water Security Strategy)', 'Reserves to more than double by 2028; demand per person among the highest globally', 'Most complete water targets in the Gulf', 'uae_wss']
      ],
      enablers: [['Strong', 'Climate law in force with reporting duties; technical guidance pending'], ['Strong', 'Large climate investment vehicles; active green bond market'], ['Partial', 'Few accredited verifiers and MRV specialists'], ['Strong', 'COP28 host; leads the Mangrove Alliance for Climate'], ['Partial', 'Facility-level reporting just starting'], ['Partial', 'Strong institutes; few local cleantech scale-ups']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Make the climate law work in practice', problem: 'Every large emitter must measure and report, but guidance, thresholds and the verifier pool are not in place.', buyer: 'Ministry of Climate Change and Environment; Environment Agency Abu Dhabi', trigger: 'Technical guidance pending; Abu Dhabi verification from 2027', next: 'Offer a guidance and sector rollout plan' },
        { area: 'T7', gap: 'D', title: 'Cut water demand by a fifth', problem: 'The 21% demand cut by 2036 needs tariff, efficiency and reuse levers that are not yet funded.', buyer: 'Ministry of Energy and Infrastructure; water utilities', trigger: 'Reserve plan announced 7 Dec 2026', next: 'Demand-side diagnostic proposal' },
        { area: 'T5', gap: 'D', title: 'Roadmap to 80% landfill diversion', problem: 'Diversion target for 2031 with no published national rate.', buyer: 'Tadweer Group; MOCCAE', trigger: 'Textile recycling drive launched June 2026', next: 'Baseline and roadmap workshop' }
      ]
    },
    {
      id: 'SAU', name: 'Saudi Arabia', kind: 'Client', peer: 'UAE', grid: 'D,A,D,D,Dt,A,Dt',
      headline: 'Renewables were 2% of 2024 power, but 18.8 GW was installed by August 2026: the build-out is real, the 50% goal for 2030 is the test.',
      target: { type: 'rel', label: 'Net cuts of 335 Mt a year by 2040 against a baseline; net zero 2060', src: 'sau_argus' },
      powerGoal: { text: '50% renewables by 2030; 18.8 GW installed Aug 2026', basis: 'power mix; 20 GW goal for end-2026', src: 'sau_188' },
      areas: [
        ['Net zero 2060; 335 Mt/yr net cuts by 2040 against a baseline', '806 Mt in 2024 (OWID) and rising; renewables 2.2% of 2024 generation, 18.8 GW installed by Aug 2026', 'Behind the UAE on both date and path', 'sau_argus'],
        ['No quantified national adaptation target found', 'Heat and flash-flood risk rising in cities', 'Same gap across the Gulf', 'sau_ndc', 'J'],
        ['30% of land and sea protected by 2030 (Saudi Green Initiative)', '18.1% of land and 6.5% of sea protected (reported 2024)', 'Below the global 30x30 path', 'sau_sgi_pa'],
        ['10bn trees and 40m hectares restored (Saudi Green Initiative)', 'Planting far below a straight-line path (desk estimate)', 'Most ambitious land goal in the set', 'sau_sgi', 'J'],
        ['Landfill diversion goals under the national waste centre', 'No national diversion rate published', 'Same data gap as the UAE', 'judgement', 'J'],
        ['No PM2.5 reduction target found', 'Dust and industry drive exposure', 'Common Gulf gap', 'sau_ndc', 'J'],
        ['National Water Strategy 2030 cuts non-renewable groundwater use', 'Latest progress not public', 'Desalination energy now a decarbonisation lever', 'judgement', 'J']
      ],
      enablers: [['Partial', 'No framework climate law; carbon market rules emerging'], ['Strong', 'PIF green bonds and project finance depth'], ['Partial', 'Large localisation push; green skills thin'], ['Strong', 'Hosted UNCCD COP16 in Riyadh (2024)'], ['Weak', 'Inventory updates lag'], ['Partial', 'KAUST and giga-project pilots']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Keep the 18.8 GW build-out on track for 50% by 2030', problem: 'Capacity is growing fast but missed the end-2026 step by about 1.2 GW; grid, storage and connection timelines decide the 2030 mix.', buyer: 'Ministry of Energy; Saudi Power Procurement Company', trigger: '20 GW end-2026 milestone; next procurement round', next: 'Delivery bottleneck review across awarded rounds' },
        { area: 'T4', gap: 'D', title: 'Delivery model for the 10bn tree programme', problem: 'The goal is huge; water and survival rates decide success.', buyer: 'National Center for Vegetation Cover', trigger: 'Next Saudi Green Initiative Forum', next: 'Restoration delivery and monitoring proposal' }
      ]
    },
    {
      id: 'QAT', name: 'Qatar', kind: 'Client', peer: 'UAE', grid: 'Dt,A,At,At,Dt,A,Dt',
      headline: 'First absolute goal, a 42 Mt cut by 2040 from 2019, arrives as emissions climb: OWID shows 20% growth since 2019 and no net zero year.',
      target: { type: 'rel', label: 'Cut 42 MtCO2e by 2040 from 2019 levels (NDC 3.0); no net zero year', src: 'qat_ndc' },
      powerGoal: null,
      areas: [
        ['Cut 42 Mt by 2040 from 2019 (NDC 3.0); no net zero year', 'OWID series: 149 Mt in 2024, up 20% on 2019 (indicative); 49 t per person', 'UAE has net zero 2050', 'qat_ndc'],
        ['No quantified adaptation target found', 'Coastal and heat exposure high', 'Same gap across the Gulf', 'qat_ndc', 'J'],
        ['No marine protection target found', 'Thin public data', 'UAE ahead on blue carbon', 'qat_ndc', 'J'],
        ['No land degradation target found', 'Thin public data', 'Saudi Arabia has a 10bn tree goal', 'qat_ndc', 'J'],
        ['Recycling targets in the national development strategy', 'Progress not published', 'Same data gap across the Gulf', 'judgement', 'J'],
        ['No PM2.5 reduction target found', 'Dust and industry drive exposure', 'Common Gulf gap', 'qat_ndc', 'J'],
        ['Water security strategy targets', 'Groundwater and reuse progress not public', 'UAE has the most complete water targets', 'judgement', 'J']
      ],
      enablers: [['Weak', 'No framework climate law'], ['Strong', 'Sovereign wealth and LNG revenues'], ['Partial', 'Small workforce; heavy reliance on expats'], ['Partial', 'Active in gas diplomacy, less in climate coalitions'], ['Weak', 'Transparency report due 31 Dec 2026'], ['Partial', 'Qatar Foundation research base']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Delivery plan for the 42 Mt cut and a net zero pathway', problem: 'Qatar has its first absolute goal but no published pathway and no net zero year, while emissions rise.', buyer: 'Ministry of Environment and Climate Change', trigger: 'Transparency report due 31 Dec 2026', next: 'Pathway options workshop' },
        { area: 'T1', gap: 'D', title: 'Low-carbon LNG and carbon capture case', problem: 'Buyers in Asia and Europe ask for lower-carbon LNG; capture plans need a credible MRV story.', buyer: 'QatarEnergy', trigger: 'EU methane rules for imported gas', next: 'Methane and capture readiness review' }
      ]
    },
    {
      id: 'KAZ', name: 'Kazakhstan', kind: 'Prospect', peer: 'UZB', grid: 'D,A,Dt,D,A,A,A',
      headline: '9% below 1990 on its own inventory, but the 17% cut by 2035 still needs another 8.5% while coal dominates power.',
      target: { type: 'abs', base: 1990, year: 2035, cut: 0.17, label: '17% below 1990 by 2035, 25% with support (NDC 3.0)', src: 'kaz_ndc', inv: { baseVal: 385, latestYear: 2023, latestVal: 349.2 } },
      powerGoal: { text: '20% renewables by 2035 (NDC 3.0)', basis: 'generation excl. large hydro; the bar includes hydro', src: 'kaz_ndc' },
      areas: [
        ['17% below 1990 by 2035 (about 320 Mt); carbon neutral by 2060', '349 Mt in 2023 on the national inventory, above a straight-line path (about 337 Mt)', 'Uzbekistan has no absolute cap', 'kaz_ndc'],
        ['No quantified adaptation target found', 'Drought and flood losses rising', 'Same gap in Uzbekistan', 'kaz_ndc', 'J'],
        ['Protected area expansion goals', 'Thin recent data', 'Steppe and Caspian habitats under pressure', 'judgement', 'J'],
        ['Land degradation neutrality commitment', 'Pasture degradation continues', 'Uzbekistan ahead on Aral restoration', 'judgement', 'J'],
        ['No national recycling target with a date found', 'Landfill remains the default', 'Turkey has a zero waste programme', 'kaz_ndc', 'J'],
        ['No PM2.5 reduction target found', 'Winter coal smog in Almaty and Astana', 'One of the worst urban air problems in the set', 'kaz_ndc', 'J'],
        ['No quantified water efficiency target found', 'Transboundary river dependence', 'Uzbekistan targets 25% better water efficiency', 'kaz_ndc', 'J']
      ],
      enablers: [['Partial', 'Emissions trading since 2013; allocation remains generous'], ['Partial', 'MDB-backed renewables auctions'], ['Partial', 'Engineering base; green skills thin'], ['Strong', 'Active in Central Asian and EU energy partnerships'], ['Partial', 'Regular inventories'], ['Weak', 'Low R&D intensity']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Coal exit and grid plan for the 2035 cap', problem: 'A further 8.5% cut from 2023 is needed by 2035, with renewables at about 7% of power against 20%.', buyer: 'Ministry of Energy; Ministry of Ecology and Natural Resources', trigger: 'Next national emissions allocation plan', next: 'Power sector pathway and ETS tightening options' },
        { area: 'T6', gap: 'A', title: 'Clean air plan for Almaty', problem: 'Winter smog from coal heating with no national reduction target.', buyer: 'Akimat of Almaty; Ministry of Ecology', trigger: 'Winter smog season under way', next: 'City air quality diagnostic' }
      ]
    },
    {
      id: 'UZB', name: 'Uzbekistan', kind: 'Prospect', peer: 'KAZ', grid: 'A,A,Dt,O,A,At,D',
      headline: 'A 50% intensity cut by 2035 still lets emissions grow (up 21% since 2019); the Aral Sea restoration is the bright spot.',
      target: { type: 'rel', label: '50% lower emissions per unit of GDP by 2035 vs 2010 (NDC 3.0, intensity target)', src: 'uzb_ndc' },
      powerGoal: { text: 'Clean capacity above 50% by 2030; 25 GW renewables', basis: 'capacity, not generation', src: 'uzb_ndc' },
      areas: [
        ['50% lower intensity of GDP by 2035 vs 2010 (NDC 3.0)', 'OWID series: 167 Mt in 2024, up 21% on 2019 (indicative); low-carbon power 19% of 2025 generation', 'Intensity target lets total emissions grow', 'uzb_ndc'],
        ['No quantified adaptation target found', 'Heat and water stress rising', 'Same gap in Kazakhstan', 'uzb_ndc', 'J'],
        ['Protected area goals', 'Thin recent data', 'Comparable with Kazakhstan', 'judgement', 'J'],
        ['2.3m hectares of afforestation in the Aral Sea region', 'About 2m hectares of green cover on the dried seabed', 'Ahead of regional peers', 'uzb_ndc'],
        ['No dated recycling target found', 'Landfill remains the default', 'Turkey has a zero waste programme', 'uzb_ndc', 'J'],
        ['No PM2.5 reduction target found', 'Tashkent winter pollution; thin monitoring', 'Similar to Kazakhstan', 'uzb_ndc', 'J'],
        ['25% better water use efficiency; drip irrigation from 0.6m to 2m hectares', 'Irrigation losses remain high', 'Most water-stressed in Central Asia', 'uzb_ndc', 'J']
      ],
      enablers: [['Partial', 'Green economy strategy; no climate law'], ['Strong', 'Gulf developers and MDB finance flowing'], ['Weak', 'Grid and project skills thin'], ['Strong', 'Active with ADB, EBRD and Gulf partners'], ['Weak', 'Inventory reporting lags'], ['Weak', 'Low R&D intensity']],
      cases: [
        { area: 'T7', gap: 'D', title: 'Irrigation efficiency programme', problem: 'Drip irrigation must more than triple to 2m hectares to deliver a 25% efficiency gain.', buyer: 'Ministry of Water Resources; ADB and World Bank programmes', trigger: 'New MDB water loans in pipeline', next: 'Programme design and delivery unit offer' },
        { area: 'T1', gap: 'A', title: 'From intensity goal to an absolute pathway', problem: 'Renewables are scaling fast, so an absolute cap is now within reach.', buyer: 'Ministry of Energy; Ministry of Ecology', trigger: 'NDC 3.0 implementation plan', next: 'Pathway and grid integration study' }
      ]
    },
    {
      id: 'TUR', name: 'Turkey', kind: 'Prospect', peer: 'KAZ', grid: 'A,Dt,Dt,Ot,D,A,A',
      headline: 'COP31 host whose 2035 cap of 643 Mt sits above today\'s emissions, while a CBAM bill of about EUR 1.7bn lands in 2026.',
      target: { type: 'cap', year: 2035, value: 643, label: '643 MtCO2e cap in 2035; net zero 2053 (NDC 3.0)', src: 'tur_ndc' },
      powerGoal: null,
      areas: [
        ['643 Mt cap in 2035; net zero 2053', 'OWID series: 610 Mt in 2024, so the cap allows growth', 'Rated weak against a 1.5C path (Climate Action Tracker)', 'tur_ndc'],
        ['National adaptation strategy 2024 to 2030', 'Implementation early', 'Ahead of Gulf peers on planning', 'judgement', 'J'],
        ['Protected area goals', 'Coverage and marine data thin', 'Mixed versus peers', 'judgement', 'J'],
        ['Land degradation neutrality and afforestation', 'Strong afforestation record', 'One of the stronger land records in the set', 'judgement', 'J'],
        ['Zero Waste programme recovery targets', 'Recovery rate below the target path', 'Most advanced circular policy in the set', 'judgement', 'J'],
        ['No PM2.5 reduction target found', 'Exposure above WHO guideline in most cities', 'Common gap', 'tur_ndc', 'J'],
        ['No quantified national water efficiency target found', 'Drought hit reservoirs in 2025 and 2026', 'Water stress rising', 'tur_ndc', 'J']
      ],
      enablers: [['Strong', 'Climate Law adopted 2025; emissions trading pilot'], ['Partial', 'Banks active in green bonds; high cost of capital'], ['Partial', 'Strong industrial engineering base'], ['Strong', 'COP31 host, Antalya, Nov 2026'], ['Partial', 'Annual inventory to UNFCCC'], ['Partial', 'Strong manufacturing; mid R&D intensity']],
      cases: [
        { area: 'T1', gap: 'A', title: 'CBAM readiness for steel and cement exporters', problem: 'Turkey is the second-largest exporter of CBAM goods to the EU (EUR 11.7bn in 2025); the 2026 bill is about EUR 1.7bn, 65% of it steel.', buyer: 'Ministry of Trade; steel producers association', trigger: 'EU certificate purchases start February 2027', next: 'Sector exposure and readiness assessment' },
        { area: 'T1', gap: 'A', title: 'Design the national emissions trading system', problem: 'The 2025 Climate Law creates an ETS whose cap and allocation decide whether a weak 2035 cap ever bites.', buyer: 'Ministry of Environment, Urbanisation and Climate Change', trigger: 'ETS pilot phase', next: 'Allocation and price corridor options paper' }
      ]
    },
    {
      id: 'IND', name: 'India', kind: 'Prospect', peer: 'TUR', grid: 'O,Dt,D,D,D,D,D',
      headline: 'On track for its new 47% intensity cut and hit 50% clean capacity early, yet only 23 of 130 cities met the 40% clean air goal.',
      target: { type: 'rel', label: '47% lower emissions intensity of GDP by 2035 vs 2005; 60% non-fossil capacity by 2035 (NDC 2031-35); net zero 2070', src: 'ind_ndc' },
      powerGoal: { text: '60% non-fossil capacity by 2035; 50% reached 2025', basis: 'capacity, not generation', src: 'ind_ndc' },
      areas: [
        ['47% lower intensity by 2035 vs 2005; 60% non-fossil capacity by 2035', '50% non-fossil capacity reached in 2025; low-carbon power 27% of 2025 generation', 'Ahead on capacity, behind on generation', 'ind_ndc'],
        ['Heat action plans in many states; no national adaptation plan filed', 'Heat deaths and losses rising', 'Ahead of the Gulf on local plans', 'judgement', 'J'],
        ['30x30 commitment under the global biodiversity framework', 'Below the path', 'Common gap', 'judgement', 'J'],
        ['26m hectares restored by 2030', 'Behind the path', 'Comparable to the Saudi land goal', 'judgement', 'J'],
        ['Plastic packaging EPR targets', 'Compliance and recycling rates below targets', 'Most detailed EPR rules in the set', 'judgement', 'J'],
        ['Up to 40% lower PM10 by 2025-26 vs 2017-18 in 130 cities (NCAP)', '23 of 130 cities met the 40% goal; 68 still exceed the national standard', 'Worst exposure in the set', 'ind_ncap'],
        ['Tap water and groundwater targets', 'Groundwater depletion continues in the north', 'Most water-stressed large economy', 'judgement', 'J']
      ],
      enablers: [['Strong', 'Carbon credit trading scheme launched'], ['Partial', 'Large public schemes; high cost of capital'], ['Strong', 'Deep engineering and IT talent pool'], ['Strong', 'International Solar Alliance founder'], ['Partial', 'Inventory reporting improving'], ['Partial', 'Fast-growing cleantech start-up base']],
      cases: [
        { area: 'T6', gap: 'D', title: 'Design the next phase of the clean air programme', problem: 'Only 23 of 130 cities met the 40% goal; 28 still lack continuous monitoring and 26% of released funds are unspent.', buyer: 'Ministry of Environment, Forest and Climate Change', trigger: 'Programme target year 2025-26 has closed', next: 'City delivery diagnostic offer' },
        { area: 'T1', gap: 'O', title: 'Carbon market compliance for heavy industry', problem: 'The carbon credit trading scheme sets intensity targets for steel, cement and aluminium plants.', buyer: 'Bureau of Energy Efficiency; large industrial groups', trigger: 'First compliance cycle under way', next: 'Plant readiness and MRV programme' }
      ]
    },
    {
      id: 'IRQ', name: 'Iraq', kind: 'Prospect', peer: 'SAU', grid: 'A,At,At,At,At,At,A',
      headline: 'Pledges only up to 5% below business as usual by 2035 on its own, with no quantified targets found in six of seven areas.',
      target: { type: 'rel', label: 'Up to 5% below business as usual by 2035; up to 22% with support (updated NDC)', src: 'irq_ndc' },
      powerGoal: null,
      areas: [
        ['Up to 5% below business as usual by 2035; 22% with support', 'OWID series: 389 Mt in 2024, up 7% on 2019 (indicative); renewables 2% of power', 'Weakest target in the set', 'irq_ndc'],
        ['Adaptation priorities named, but no quantified targets found', 'Extreme heat and drought', 'Highest physical risk in the set', 'irq_ndc', 'J'],
        ['Marshlands named as a priority; no quantified target found', 'Marshlands under severe stress', 'Thin data', 'irq_ndc', 'J'],
        ['No land degradation target found', 'Dust storms more frequent', 'Thin data', 'irq_ndc', 'J'],
        ['No circular economy target found', 'Open dumping common', 'Thin data', 'irq_ndc', 'J'],
        ['No PM2.5 reduction target found', 'Flaring and generators drive exposure', 'Thin data', 'irq_ndc', 'J'],
        ['Water named as a priority; no quantified national target found', 'Tigris and Euphrates flows at record lows', 'Most acute water crisis in the set', 'irq_ndc', 'J']
      ],
      enablers: [['Weak', 'No climate law'], ['Partial', 'Oil revenues; international partners on gas'], ['Weak', 'Skills gaps across ministries'], ['Partial', 'Gas growth deal with international oil companies'], ['Weak', 'Inventory reporting lags'], ['Weak', 'Very low R&D intensity']],
      cases: [
        { area: 'T1', gap: 'A', title: 'Capture flared gas for power', problem: 'Large volumes of gas are flared while the grid runs short and imports power.', buyer: 'Ministry of Oil; Ministry of Electricity', trigger: 'Gas growth projects in delivery', next: 'Flaring reduction programme office offer' },
        { area: 'T7', gap: 'A', title: 'Water security strategy with targets', problem: 'River flows are at record lows with no quantified national targets.', buyer: 'Ministry of Water Resources; donors', trigger: 'NDC adaptation priorities launched Oct 2026', next: 'Target-setting and investment plan proposal' }
      ]
    }
  ];

  const opportunities = [
    { rank: 1, c: 'UAE', gap: 'D', area: 'T1', title: 'Roll out emissions reporting under the climate law', buyer: 'MOCCAE; Environment Agency Abu Dhabi', trigger: 'Guidance pending; verification from 2027', when: 'Q1 2027', prize: 'Large', size: '196 to 104 Mt path by 2035 rests on it', next: 'Offer guidance and sector rollout plan', robust: [1, 1, 1, 1], src: 'uae_ndc' },
    { rank: 2, c: 'TUR', gap: 'A', gapNote: 'weak 2035 cap', area: 'T1', title: 'CBAM readiness for steel and cement exporters', buyer: 'Ministry of Trade; steel association', trigger: 'EU certificate purchases start', when: 'Feb 2027', prize: 'Large', size: 'EUR 1.7bn CBAM bill in 2026', next: 'Sector exposure and readiness assessment', robust: [1, 1, 1, 1], src: 'tur_cbam' },
    { rank: 3, c: 'IND', gap: 'D', area: 'T6', title: 'Next phase of the clean air programme', buyer: 'Ministry of Environment, Forest and Climate Change', trigger: 'Programme target year closed', when: 'Now', prize: 'Medium', size: '107 of 130 cities missed the 40% goal', next: 'City delivery diagnostic', robust: [1, 0, 1, 0], src: 'ind_ncap' },
    { rank: 4, c: 'UAE', gap: 'D', area: 'T7', title: 'Water demand and reserve programme', buyer: 'Ministry of Energy and Infrastructure; utilities', trigger: 'Reserves to double by 2028', when: 'Announced 7 Dec', prize: 'Large', size: '21% national demand cut by 2036', next: 'Demand-side diagnostic', robust: [1, 1, 0, 0], src: 'uae_water', fresh: true },
    { rank: 5, c: 'QAT', gap: 'D', area: 'T1', title: 'Delivery plan for the 42 Mt cut and net zero pathway', buyer: 'Ministry of Environment and Climate Change', trigger: 'Transparency report due', when: '31 Dec 2026', prize: 'Medium', size: '42 Mt cut by 2040 from 2019', next: 'Pathway options workshop', robust: [1, 0, 1, 0], src: 'qat_ndc' }
  ];

  const pulse = [
    { date: '11 Dec', title: 'Hormuz traffic still far below pre-war levels', text: 'Attacks on shipping keep the strait contested; tankers divert from Fujairah.', tag: 'Macro', src: 'hormuz_aj', so: 'Security first holds' },
    { date: '8 Dec', title: 'Brent breaks below USD 90', text: 'Weaker 2027 demand pulls oil down from the March peak, despite Hormuz risk.', tag: 'Macro', src: 'brent', so: 'Edging toward Drift' },
    { date: '7 Dec', title: 'UAE to more than double strategic water reserves by 2028', text: 'New trigger for pitch 4 on water demand and storage.', tag: 'UAE · Water', src: 'uae_water', so: 'New pitch trigger', fresh: true },
    { date: '26 Nov', title: 'UAE raises clean energy target to 35% by 2031', text: 'Mitigation ambition up; delivery gap widens until emissions fall.', tag: 'UAE · Mitigation', src: 'uae_35', so: 'Ambition up, delivery gap wider' },
    { date: '22 Nov', title: 'COP31 in Antalya closes', text: 'Progress on implementation, but stalls on a range of key issues.', tag: 'Global', src: 'cop31', so: 'Weak policy momentum' }
  ];

  /* Macro drivers: impacts per country on the 7 areas. a accelerates, s slows, m mixed, n little effect */
  const drivers = [
    { id: 'oil', name: 'Oil and Hormuz shock', now: 'Brent peaked near USD 126 in March 2026 and broke below USD 90 on 8 Dec; the strait is still contested.', src: 'brent' },
    { id: 'cbam', name: 'EU CBAM carbon costs', now: 'Definitive phase began Jan 2026; importers buy certificates from Feb 2027.', src: 'cbam' },
    { id: 'tech', name: 'Clean tech deflation', now: 'Solar and battery prices keep falling, making renewables the cheapest new power in all 8 markets.', src: 'judgement' },
    { id: 'ai', name: 'AI data centre demand', now: 'Large data centre build-outs add new power and cooling load in the Gulf and India (scale estimated).', src: 'judgement' }
  ];
  const impacts = {
    UAE: { oil: { ch: [['Fiscal revenue', 1, 'Higher prices on barrels exported via Fujairah'], ['Physical risk', 1, 'Coast, ports and desalination intakes exposed'], ['Security spending', 1, 'Route diversification takes priority']], im: 'm|Windfall funds clean energy; upstream competes,a|Resilience of ports and desalination becomes a security priority,m|Spill risk to mangroves rises and so does protection money,n|Little direct link,s|Cheap feedstock keeps virgin plastic cheaper,n|Little direct link,a|Desalination plants move outside Hormuz; reserves double' }, cbam: 'a,n,n,n,a,n,n', tech: 'a,n,n,n,m,a,a', ai: 'm,n,n,n,m,n,s' },
    SAU: { oil: { ch: [['Fiscal revenue', 1, 'Red Sea export routes avoid Hormuz'], ['Security spending', 1, 'Pipeline and port resilience'], ['Investment appetite', 1, 'PIF has more to deploy']], im: 'm|Revenue funds renewables but upstream wins attention,a|Infrastructure resilience rises up the agenda,n|Little direct link,m|Funds exist; attention shifts,s|Cheap feedstock keeps virgin plastic cheap,n|Little direct link,m|Desalination resilience rises; demand reform waits' }, cbam: 'm,n,n,n,a,n,n', tech: 'a,n,n,n,n,a,a', ai: 'm,n,n,n,m,n,s' },
    QAT: { oil: { ch: [['LNG exports disrupted', 0, 'Qatar\'s exports must pass Hormuz'], ['Fiscal space', 0, 'Volumes fall even as prices rise'], ['Security spending', 1, 'Diversification of routes and buyers']], im: 's|Climate spending squeezed by lost export volumes,a|Resilience of coastal assets rises,n|Little direct link,n|Little direct link,n|Little direct link,n|Little direct link,a|Water storage becomes a security asset' }, cbam: 'n,n,n,n,n,n,n', tech: 'a,n,n,n,n,n,a', ai: 'm,n,n,n,n,n,s' },
    KAZ: { oil: { ch: [['Fiscal revenue', 1, 'Exports via the CPC pipeline avoid Hormuz'], ['Coal reliance', 1, 'Domestic coal stays the cheap fuel'], ['Investment appetite', 1, 'Western buyers court Caspian supply']], im: 'm|Windfall exists but coal lock-in persists,n|Little direct link,n|Little direct link,n|Little direct link,n|Little direct link,s|More coal heating keeps winter smog high,n|Little direct link' }, cbam: 'a,n,n,n,a,a,n', tech: 'a,n,n,n,n,a,n', ai: 'n,n,n,n,n,n,n' },
    UZB: { oil: { ch: [['Import costs', 0, 'Fuel import bill rises'], ['Energy security push', 1, 'Stronger case for domestic renewables'], ['Remittances', 0, 'Russia and Gulf remittances wobble']], im: 'a|Security case speeds solar and wind,s|Budgets tighten,n|Little direct link,n|Little direct link,n|Little direct link,n|Little direct link,m|Pumping costs rise; efficiency pays back faster' }, cbam: 'n,n,n,n,n,n,n', tech: 'a,n,n,n,n,a,a', ai: 'n,n,n,n,n,n,n' },
    TUR: { oil: { ch: [['Import bill', 0, 'Turkey imports most of its oil and gas'], ['Energy security push', 1, 'Renewables and nuclear as security plays'], ['Inflation', 0, 'Higher prices squeeze budgets']], im: 'a|Security case speeds renewables,s|Tight budgets delay adaptation spending,s|Nature budgets cut first,n|Little direct link,a|Costlier virgin plastic makes recycling competitive,m|Less driving but more coal power,n|Little direct link' }, cbam: 'a,n,n,n,a,a,n', tech: 'a,a,n,n,m,a,a', ai: 'm,n,n,n,n,n,n' },
    IND: { oil: { ch: [['Import bill', 0, 'Crude and LNG imports cost more; rupee under pressure'], ['Energy security push', 1, 'Stronger case to cut imported fuel'], ['Coal reliance', 1, 'Domestic coal is the fallback fuel']], im: 'm|Solar and EVs gain as security plays; more coal burnt near term,s|Tighter state budgets delay heat and flood programmes,s|Nature budgets are often cut first,n|Restoration runs on existing schemes,a|Costlier virgin plastic makes recycling competitive,s|More coal and diesel generators worsen PM2.5,m|Costly diesel pumping saves groundwater; solar pumps gain' }, cbam: 'a,n,n,n,a,a,n', tech: 'a,a,n,n,m,a,a', ai: 'm,n,n,n,m,m,s' },
    IRQ: { oil: { ch: [['Export disruption', 0, 'Basra exports must pass Hormuz'], ['Fiscal stress', 0, 'Budget depends on oil volumes'], ['Power shortages', 0, 'Gas and power imports disrupted']], im: 's|Flaring capture delayed by fiscal stress,s|Adaptation spending squeezed,n|Little direct link,n|Little direct link,n|Little direct link,s|More diesel generators,s|Water projects delayed' }, cbam: 'n,n,n,n,n,n,n', tech: 'a,n,n,n,n,a,a', ai: 'n,n,n,n,n,n,n' }
  };

  /* Channels and reasons for the three structural drivers (same logic in every market; codes vary by market) */
  const driverLogic = {
    cbam: { ch: [['Export competitiveness', 0, 'Steel, aluminium, cement and fertiliser exports to the EU pay a carbon cost'], ['Carbon pricing pressure', 1, 'A domestic carbon price keeps the revenue at home']],
      why: ['Plant-level decarbonisation and MRV become urgent for exporters', 'No direct link', 'No direct link', 'No direct link', 'Scrap and recycled metal gain value', 'Cleaner furnaces cut industrial pollution', 'No direct link'] },
    tech: { ch: [['Capital cost', 0, 'Cheaper solar, wind, batteries and electrolysers'], ['Investment appetite', 1, 'Better returns on clean projects']],
      why: ['Cheaper solar and storage speed power targets', 'Affordable solar cooling and early-warning sensors', 'No direct link', 'No direct link', 'A wave of panel waste arrives in the 2030s', 'Electric buses and two-wheelers cut urban PM2.5', 'Solar-powered pumping and desalination get cheaper'] },
    ai: { ch: [['Power demand', 1, 'Data centres add new load'], ['Investment appetite', 1, 'Tech buyers sign clean power deals']],
      why: ['Clean power deals grow, but new load can extend gas or coal', 'No direct link', 'No direct link', 'No direct link', 'More e-waste', 'Depends on which fuel meets the new load', 'Cooling competes for scarce water'] }
  };

  const scenarios = [
    { id: 'S1', name: 'Windfall transition', x: 1, y: 1, desc: 'High oil, strong policy. Gulf windfalls fund clean energy and resilience at scale.', sells: 'Capital programme design, giga-project delivery, transition investment strategy' },
    { id: 'S2', name: 'Security first', x: 1, y: 0, desc: 'High oil, weak policy. Energy and water security trump climate; resilience gets funded, targets slip.', sells: 'Resilience of water and power, energy security strategy, CBAM defence for exporters' },
    { id: 'S3', name: 'Cheap oil, hard rules', x: 0, y: 1, desc: 'Low oil, strong policy. CBAM and buyer rules bite while budgets tighten.', sells: 'Cost-efficient compliance, carbon markets, MRV, efficiency programmes' },
    { id: 'S4', name: 'Drift', x: 0, y: 0, desc: 'Low oil, weak policy. Budgets tighten and targets slip quietly.', sells: 'Prioritisation and cost-out of programmes, delivery turnarounds' }
  ];
  const reading = {
    current: 'S2',
    drift: 'S4',
    oilPos: 0.6, policyPos: 0.09,
    signposts: [
      { name: 'Brent price', state: 'Below USD 90 since 8 Dec, from a USD 126 peak', dir: 'toward low oil', src: 'brent' },
      { name: 'Hormuz traffic', state: 'Contested; attacks on shipping continue', dir: 'holds security first', src: 'hormuz_aj' },
      { name: 'Global policy', state: 'COP31 closed stalling on key issues', dir: 'weak policy', src: 'cop31' },
      { name: 'Trade carbon rules', state: 'CBAM certificate purchases from Feb 2027', dir: 'toward hard rules', src: 'cbam' },
      { name: 'Regional ambition', state: 'UAE raised clean power target to 35% by 2031', dir: 'toward strong policy', src: 'uae_35' }
    ]
  };

  return { driverLogic, sources, areas, enablers, countries, opportunities, pulse, drivers, impacts, scenarios, reading, asOf: '16 Dec 2026', week: 'Week of 14 Dec 2026' };
})();
