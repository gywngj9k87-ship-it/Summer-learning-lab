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
    ndcreg: { label: 'UNFCCC NDC registry (national NDC documents)', url: 'https://unfccc.int/NDCREG' },
    canvas: { label: 'OW framework canvas, Global and UAE boards (internal desk research, Dec 2026)', url: 'https://claude.ai/artifact/LHY46LXJ7TxRTAY5iurnSZ' },
    judgement: { label: 'OW judgement, labelled as such; evidence line added by the weekly agent', url: '' }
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
  const countries = [
    {
      id: 'UAE', name: 'UAE', kind: 'Client', peer: 'SAU', grid: 'D,A,O,A,Dt,A,D',
      headline: 'The Gulf\'s strongest targets, but emissions are still 8% above the 2019 base year the NDC cuts from.',
      target: { type: 'abs', base: 2019, year: 2035, cut: 0.47, label: '47% below 2019 by 2035', src: 'uae_ndc' },
      powerTarget: { v: 35, year: 2031, label: '35% clean power by 2031', src: 'uae_35' },
      areas: [
        ['47% below 2019 by 2035; net zero 2050; 35% clean power by 2031', 'Emissions 260 Mt in 2024, above the 2019 base; clean power 32% in 2024', 'Ahead of Saudi (net zero 2060) and Qatar (none)', 'uae_ndc'],
        ['No quantified national resilience targets for heat or coast', 'Adaptation programme exists; strategic water reserves to double by 2028', 'Same gap in Saudi and Qatar', 'canvas'],
        ['100m mangroves by 2030', '51m planted by August 2026, ahead of a straight-line path', 'Ahead of Gulf peers on blue carbon', 'canvas'],
        ['No national land degradation target found', 'Restoration is project by project', 'Saudi has a 10bn tree goal', 'canvas'],
        ['80% landfill diversion by 2031 (Circular Economy Policy)', 'No national diversion rate published', 'Saudi and Qatar also miss diversion goals', 'canvas'],
        ['National air standards above the WHO guideline; no reduction target', 'Good monitoring in Abu Dhabi and Dubai', 'Common Gulf gap; dust limits what targets can achieve', 'canvas'],
        ['Cut demand 21%, reuse 95% of treated water by 2036', 'Reserves to more than double by 2028; demand per person among the highest globally', 'Most complete water targets in the Gulf', 'uae_water']
      ],
      enablers: [['Strong', 'Climate law in force with reporting duties; technical guidance pending'], ['Strong', 'Large climate investment vehicles; active green bond market'], ['Partial', 'Few accredited verifiers and MRV specialists'], ['Strong', 'COP28 host; leads the Mangrove Alliance for Climate'], ['Partial', 'Facility-level reporting just starting'], ['Partial', 'Strong institutes; few local cleantech scale-ups']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Make the climate law work in practice', problem: 'Every large emitter must measure and report, but guidance, thresholds and the verifier pool are not in place.', buyer: 'Ministry of Climate Change and Environment; Environment Agency Abu Dhabi', trigger: 'Technical guidance pending; Abu Dhabi verification from 2027', next: 'Offer a guidance and sector rollout plan' },
        { area: 'T7', gap: 'D', title: 'Cut water demand by a fifth', problem: 'The 21% demand cut by 2036 needs tariff, efficiency and reuse levers that are not yet funded.', buyer: 'Ministry of Energy and Infrastructure; water utilities', trigger: 'Reserve plan announced 7 Dec 2026', next: 'Demand-side diagnostic proposal' },
        { area: 'T5', gap: 'D', title: 'Roadmap to 80% landfill diversion', problem: 'Diversion target for 2031 with no published baseline.', buyer: 'Tadweer Group; MOCCAE', trigger: 'Textile recycling drive launched June 2026', next: 'Baseline and roadmap workshop' }
      ]
    },
    {
      id: 'SAU', name: 'Saudi Arabia', kind: 'Client', peer: 'UAE', grid: 'D,A,D,D,Dt,A,Dt',
      headline: 'Big goals, slow delivery: 2% of power is renewable against a 50% goal for 2030.',
      target: { type: 'rel', label: 'Net cuts of 335 Mt a year by 2040 against a baseline; net zero 2060', src: 'sau_argus' },
      powerTarget: { v: 50, year: 2030, label: '50% renewables in the power mix by 2030', src: 'sau_ndc' },
      areas: [
        ['Net zero 2060; 335 Mt/yr net cuts by 2040 against a baseline', 'Emissions 806 Mt in 2024 and still rising; renewables 2% of power', 'Behind UAE on both date and path', 'sau_argus'],
        ['No quantified national adaptation targets', 'Heat and flash-flood risk rising in cities', 'Same gap across the Gulf', 'judgement'],
        ['30% of land and sea protected by 2030', '18.1% of land and 6.5% of sea protected (2023)', 'Below the global 30x30 path', 'canvas'],
        ['10bn trees; 40m hectares restored (Saudi Green Initiative)', 'About 44m trees planted by 2023', 'Most ambitious land goal in the set', 'canvas'],
        ['Landfill diversion goals under the national waste centre', 'No national diversion rate published', 'Same data gap as UAE', 'judgement'],
        ['No PM2.5 reduction target', 'Dust and industry drive exposure', 'Common Gulf gap', 'judgement'],
        ['National Water Strategy 2030 cuts non-renewable groundwater use', 'Latest progress not public', 'Desalination energy now a decarbonisation lever', 'judgement']
      ],
      enablers: [['Partial', 'No framework climate law; carbon market rules emerging'], ['Strong', 'PIF green bonds and project finance depth'], ['Partial', 'Large localisation push; green skills thin'], ['Strong', 'Hosted UNCCD COP16 in Riyadh (2024)'], ['Weak', 'Inventory updates lag'], ['Partial', 'KAUST and giga-project pilots']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Close the 2% to 50% renewables gap', problem: 'Procurement rounds are awarded but grid, storage and connection timelines hold back delivery.', buyer: 'Ministry of Energy; Saudi Power Procurement Company', trigger: 'Next national renewables procurement round', next: 'Delivery bottleneck review across awarded rounds' },
        { area: 'T4', gap: 'D', title: 'Delivery model for the 10bn tree programme', problem: 'The goal is huge and planting is far behind; water and survival rates decide success.', buyer: 'National Center for Vegetation Cover', trigger: 'Next Saudi Green Initiative Forum', next: 'Restoration delivery and monitoring proposal' }
      ]
    },
    {
      id: 'QAT', name: 'Qatar', kind: 'Client', peer: 'UAE', grid: 'A,A,At,At,Dt,A,Dt',
      headline: 'No net zero year and the highest emissions per person in the set: an ambition story.',
      target: { type: 'rel', label: '25% below business as usual by 2030; no net zero year', src: 'ndcreg' },
      powerTarget: null,
      areas: [
        ['25% below business as usual by 2030; no net zero year', 'Emissions 149 Mt in 2024, up 20% since 2019; 49 t per person', 'Weakest Gulf target; UAE has net zero 2050', 'owid_ghg'],
        ['No quantified adaptation targets', 'Coastal and heat exposure high', 'Same gap across the Gulf', 'judgement'],
        ['No marine protection target found', 'Thin public data', 'UAE ahead on blue carbon', 'judgement'],
        ['No land degradation target found', 'Thin public data', 'Saudi has a 10bn tree goal', 'judgement'],
        ['Recycling targets in the national development strategy', 'Progress not published', 'Same data gap across the Gulf', 'judgement'],
        ['No PM2.5 reduction target', 'Dust and industry drive exposure', 'Common Gulf gap', 'judgement'],
        ['Water security strategy targets', 'Groundwater and reuse progress not public', 'UAE has the most complete water targets', 'judgement']
      ],
      enablers: [['Weak', 'No framework climate law'], ['Strong', 'Sovereign wealth and LNG revenues'], ['Partial', 'Small workforce; heavy reliance on expats'], ['Partial', 'Active in gas diplomacy, less in climate coalitions'], ['Weak', 'Transparency report due 31 Dec 2026'], ['Partial', 'Qatar Foundation research base']],
      cases: [
        { area: 'T1', gap: 'A', title: 'Long-term strategy and net zero pathway', problem: 'Qatar has no net zero year and its 2030 goal is set against business as usual.', buyer: 'Ministry of Environment and Climate Change', trigger: 'Transparency report due 31 Dec 2026', next: 'Pathway options workshop' },
        { area: 'T1', gap: 'A', title: 'Low-carbon LNG and carbon capture case', problem: 'Buyers in Asia and Europe ask for lower-carbon LNG; capture plans need a credible MRV story.', buyer: 'QatarEnergy', trigger: 'EU methane rules for imported gas', next: 'Methane and capture readiness review' }
      ]
    },
    {
      id: 'KAZ', name: 'Kazakhstan', kind: 'Prospect', peer: 'UZB', grid: 'D,A,Dt,D,A,A,A',
      headline: 'Has a carbon market and a 2060 goal, but emissions sit 3% above 1990 against a 15% cut by 2030.',
      target: { type: 'abs', base: 1990, year: 2030, cut: 0.15, label: '15% below 1990 by 2030, unconditional NDC', src: 'ndcreg' },
      powerTarget: null,
      areas: [
        ['15% below 1990 by 2030; carbon neutral by 2060', 'Emissions 324 Mt in 2024, above 1990; coal dominates power', 'Uzbekistan has no absolute cap', 'owid_ghg'],
        ['No quantified adaptation targets', 'Drought and flood losses rising', 'Same gap in Uzbekistan', 'judgement'],
        ['Protected area expansion goals', 'Thin recent data', 'Steppe and Caspian habitats under pressure', 'judgement'],
        ['Land degradation neutrality commitment', 'Pasture degradation continues', 'Uzbekistan ahead on Aral restoration', 'judgement'],
        ['No national recycling target with a date', 'Landfill remains the default', 'Turkey has a zero waste programme', 'judgement'],
        ['No PM2.5 reduction target', 'Winter coal smog in Almaty and Astana', 'One of the worst urban air problems in the set', 'judgement'],
        ['No quantified water efficiency target', 'Transboundary river dependence', 'Uzbekistan has irrigation goals', 'judgement']
      ],
      enablers: [['Partial', 'Emissions trading since 2013; allocation remains generous'], ['Partial', 'MDB-backed renewables auctions'], ['Partial', 'Engineering base; green skills thin'], ['Strong', 'Active in Central Asian and EU energy partnerships'], ['Partial', 'Regular inventories'], ['Weak', 'Low R&D intensity']],
      cases: [
        { area: 'T1', gap: 'D', title: 'Coal exit and grid plan for the 2030 cap', problem: 'Emissions sit above the 1990 baseline with five years left to cut 15%.', buyer: 'Ministry of Energy; Ministry of Ecology and Natural Resources', trigger: 'Next national emissions allocation plan', next: 'Power sector pathway and ETS tightening options' },
        { area: 'T6', gap: 'A', title: 'Clean air plan for Almaty', problem: 'Winter smog from coal heating with no national reduction target.', buyer: 'Akimat of Almaty; Ministry of Ecology', trigger: 'Winter smog season under way', next: 'City air quality diagnostic' }
      ]
    },
    {
      id: 'UZB', name: 'Uzbekistan', kind: 'Prospect', peer: 'KAZ', grid: 'A,A,Dt,O,A,At,D',
      headline: 'Fast solar and wind build-out, and the Aral Sea restoration is ahead of plan; water use is the delivery gap.',
      target: { type: 'rel', label: '35% lower emissions per unit of GDP by 2030 vs 2010 (intensity target)', src: 'ndcreg' },
      powerTarget: null,
      areas: [
        ['35% lower carbon intensity of GDP by 2030 vs 2010', 'Emissions 167 Mt in 2024, up 21% since 2019; low-carbon power 19% in 2025', 'Intensity target lets total emissions grow', 'owid_ghg'],
        ['No quantified adaptation targets', 'Heat and water stress rising', 'Same gap in Kazakhstan', 'judgement'],
        ['Protected area goals', 'Thin recent data', 'Comparable with Kazakhstan', 'judgement'],
        ['Green cover on the dried Aral Sea bed', 'About 2m hectares planted', 'Ahead of regional peers', 'canvas'],
        ['No dated recycling target', 'Landfill remains the default', 'Turkey has a zero waste programme', 'judgement'],
        ['No PM2.5 reduction target', 'Tashkent winter pollution; thin monitoring', 'Similar to Kazakhstan', 'judgement'],
        ['Water-saving irrigation targets', 'Irrigation losses remain high', 'Most water-stressed in Central Asia', 'judgement']
      ],
      enablers: [['Partial', 'Green economy strategy; no climate law'], ['Strong', 'Gulf developers and MDB finance flowing'], ['Weak', 'Grid and project skills thin'], ['Strong', 'Active with ADB, EBRD and Gulf partners'], ['Weak', 'Inventory reporting lags'], ['Weak', 'Low R&D intensity']],
      cases: [
        { area: 'T7', gap: 'D', title: 'Irrigation efficiency programme', problem: 'Agriculture uses most of the water and losses stay high.', buyer: 'Ministry of Water Resources; ADB and World Bank programmes', trigger: 'New MDB water loans in pipeline', next: 'Programme design and delivery unit offer' },
        { area: 'T1', gap: 'A', title: 'From intensity goal to an absolute pathway', problem: 'Renewables are scaling fast, so an absolute cap is now within reach.', buyer: 'Ministry of Energy; Ministry of Ecology', trigger: 'NDC 3.0 update cycle', next: 'Pathway and grid integration study' }
      ]
    },
    {
      id: 'TUR', name: 'Turkey', kind: 'Prospect', peer: 'KAZ', grid: 'A,Dt,Dt,Ot,D,A,A',
      headline: 'COP31 host whose 2035 cap of 643 Mt sits above today\'s emissions, while CBAM costs arrive in February 2027.',
      target: { type: 'cap', year: 2035, value: 643, label: '643 MtCO2e cap in 2035; net zero 2053', src: 'tur_ndc' },
      powerTarget: null,
      areas: [
        ['643 Mt cap in 2035; net zero 2053', 'Emissions 610 Mt in 2024; the cap allows growth', 'Weak against a 1.5C path (Climate Action Tracker)', 'tur_ndc'],
        ['National adaptation strategy 2024 to 2030', 'Implementation early', 'Ahead of Gulf peers on planning', 'judgement'],
        ['Protected area goals', 'Coverage and marine data thin', 'Mixed versus peers', 'judgement'],
        ['Land degradation neutrality and afforestation', 'Strong afforestation record', 'One of the stronger land records in the set', 'judgement'],
        ['Zero Waste programme recovery targets', 'Recovery rate below the target path', 'Most advanced circular policy in the set', 'judgement'],
        ['No PM2.5 reduction target', 'Exposure above WHO guideline in most cities', 'Common gap', 'judgement'],
        ['No quantified national water efficiency target', 'Drought hit reservoirs in 2025 and 2026', 'Water stress rising', 'judgement']
      ],
      enablers: [['Strong', 'Climate Law adopted 2025; emissions trading pilot'], ['Partial', 'Banks active in green bonds; high cost of capital'], ['Partial', 'Strong industrial engineering base'], ['Strong', 'COP31 host, Antalya, Nov 2026'], ['Partial', 'Annual inventory to UNFCCC'], ['Partial', 'Strong manufacturing; mid R&D intensity']],
      cases: [
        { area: 'T1', gap: 'A', title: 'CBAM readiness for steel exporters', problem: 'EU importers start buying CBAM certificates in February 2027; Turkish steel is among the most exposed.', buyer: 'Ministry of Trade; steel producers association', trigger: 'EU certificate purchases start February 2027', next: 'Sector exposure and readiness assessment' },
        { area: 'T1', gap: 'A', title: 'Design the national emissions trading system', problem: 'The 2025 Climate Law creates an ETS whose cap and allocation will decide whether the 2035 cap bites.', buyer: 'Ministry of Environment, Urbanisation and Climate Change', trigger: 'ETS pilot phase', next: 'Allocation and price corridor options paper' }
      ]
    },
    {
      id: 'IND', name: 'India', kind: 'Prospect', peer: 'TUR', grid: 'O,Dt,D,D,D,D,D',
      headline: 'Hit its 50% clean capacity goal five years early, yet clean power is 27% of generation and city air targets were missed.',
      target: { type: 'rel', label: '45% lower emissions intensity of GDP by 2030 vs 2005; net zero 2070', src: 'ind_50' },
      powerTarget: { v: 50, year: 2030, label: '50% non-fossil capacity by 2030 (met in 2025); chart shows generation', src: 'ind_50', capacity: true },
      areas: [
        ['50% non-fossil capacity by 2030; 45% lower intensity; net zero 2070', 'Capacity goal met in 2025; low-carbon generation 27% (2025)', 'Ahead on capacity, behind on generation', 'ind_50'],
        ['Heat action plans in many states; no national NAP filed', 'Heat deaths and losses rising', 'Ahead of Gulf on local plans', 'judgement'],
        ['30x30 commitment under the global biodiversity framework', 'Below the path', 'Common gap', 'judgement'],
        ['26m hectares restored by 2030', 'Behind the path', 'Comparable to Saudi land goal', 'judgement'],
        ['Plastic packaging EPR targets', 'Compliance and recycling rates below targets', 'Most detailed EPR rules in the set', 'judgement'],
        ['40% PM cut in 131 cities by 2026 (clean air programme)', 'Many cities missed the goal', 'Worst exposure in the set', 'canvas'],
        ['Tap water and groundwater targets', 'Groundwater depletion continues in the north', 'Most water-stressed large economy', 'judgement']
      ],
      enablers: [['Strong', 'Carbon credit trading scheme launched'], ['Partial', 'Large public schemes; high cost of capital'], ['Strong', 'Deep engineering and IT talent pool'], ['Strong', 'International Solar Alliance founder'], ['Partial', 'Inventory reporting improving'], ['Partial', 'Fast-growing cleantech start-up base']],
      cases: [
        { area: 'T6', gap: 'D', title: 'Design the next phase of the clean air programme', problem: 'The 2026 goal for 131 cities has been missed in many places.', buyer: 'Ministry of Environment, Forest and Climate Change', trigger: 'Programme target year has closed', next: 'City delivery diagnostic offer' },
        { area: 'T1', gap: 'D', title: 'Carbon market compliance for heavy industry', problem: 'The carbon credit trading scheme sets intensity targets for steel, cement and aluminium plants.', buyer: 'Bureau of Energy Efficiency; large industrial groups', trigger: 'First compliance cycle under way', next: 'Plant readiness and MRV programme' }
      ]
    },
    {
      id: 'IRQ', name: 'Iraq', kind: 'Prospect', peer: 'SAU', grid: 'At,At,At,At,At,At,A',
      headline: 'No quantified target in six of seven areas and some of the world\'s worst gas flaring: a pure ambition story.',
      target: { type: 'rel', label: '1 to 2% below business as usual by 2030; up to 15% with support', src: 'ndcreg' },
      powerTarget: null,
      areas: [
        ['1 to 2% below business as usual by 2030', 'Emissions 389 Mt in 2024, up 7% since 2019; renewables 2% of power', 'Weakest target in the set', 'owid_ghg'],
        ['No quantified adaptation targets', 'Extreme heat and drought', 'Highest physical risk in the set', 'judgement'],
        ['No quantified nature targets', 'Marshlands under severe stress', 'Thin data', 'judgement'],
        ['No land degradation target', 'Dust storms more frequent', 'Thin data', 'judgement'],
        ['No circular economy targets', 'Open dumping common', 'Thin data', 'judgement'],
        ['No PM2.5 reduction target', 'Flaring and generators drive exposure', 'Thin data', 'judgement'],
        ['National water strategy without quantified targets', 'Tigris and Euphrates flows at record lows', 'Most acute water crisis in the set', 'judgement']
      ],
      enablers: [['Weak', 'No climate law'], ['Partial', 'Oil revenues; international partners on gas'], ['Weak', 'Skills gaps across ministries'], ['Partial', 'Gas growth deal with international oil companies'], ['Weak', 'Inventory reporting lags'], ['Weak', 'Very low R&D intensity']],
      cases: [
        { area: 'T1', gap: 'A', title: 'Capture flared gas for power', problem: 'Large volumes of gas are flared while the grid runs short and imports power.', buyer: 'Ministry of Oil; Ministry of Electricity', trigger: 'Gas growth projects in delivery', next: 'Flaring reduction programme office offer' },
        { area: 'T7', gap: 'A', title: 'Water security strategy with targets', problem: 'River flows are at record lows with no quantified national targets.', buyer: 'Ministry of Water Resources; donors', trigger: 'Summer 2026 drought response', next: 'Target-setting and investment plan proposal' }
      ]
    }
  ];

  const opportunities = [
    { rank: 1, c: 'UAE', gap: 'D', area: 'T1', title: 'Roll out emissions reporting under the climate law', buyer: 'MOCCAE; Environment Agency Abu Dhabi', trigger: 'Guidance pending; verification from 2027', when: 'Q1 2027', prize: 'Large', next: 'Offer guidance and sector rollout plan', robust: [1, 1, 1, 1] },
    { rank: 2, c: 'TUR', gap: 'A', area: 'T1', title: 'CBAM readiness for steel exporters', buyer: 'Ministry of Trade; steel association', trigger: 'EU certificate purchases start', when: 'Feb 2027', prize: 'Large', next: 'Sector exposure and readiness assessment', robust: [1, 1, 1, 1], src: 'cbam' },
    { rank: 3, c: 'IND', gap: 'D', area: 'T6', title: 'Next phase of the clean air programme', buyer: 'Ministry of Environment, Forest and Climate Change', trigger: 'Programme target year closed', when: 'Now', prize: 'Medium', next: 'City delivery diagnostic', robust: [1, 0, 1, 0] },
    { rank: 4, c: 'UAE', gap: 'D', area: 'T7', title: 'Water demand and reserve programme', buyer: 'Ministry of Energy and Infrastructure; utilities', trigger: 'Reserves to double by 2028', when: 'Announced 7 Dec', prize: 'Large', next: 'Demand-side diagnostic', robust: [1, 1, 0, 0], src: 'uae_water', fresh: true },
    { rank: 5, c: 'QAT', gap: 'A', area: 'T1', title: 'Long-term strategy and net zero pathway', buyer: 'Ministry of Environment and Climate Change', trigger: 'Transparency report due', when: '31 Dec 2026', prize: 'Medium', next: 'Pathway options workshop', robust: [1, 0, 1, 0] }
  ];

  const pulse = [
    { date: '11 Dec', title: 'Hormuz traffic still far below pre-war levels', text: 'Attacks on shipping keep the strait contested; tankers divert from Fujairah.', tag: 'Macro', src: 'hormuz_aj', so: 'Security first holds' },
    { date: '8 Dec', title: 'Brent breaks below USD 90', text: 'Weaker 2027 demand pulls oil down from the March peak, despite Hormuz risk.', tag: 'Macro', src: 'brent', so: 'Edging toward Drift' },
    { date: '7 Dec', title: 'UAE to more than double strategic water reserves by 2028', text: 'New trigger for pitch 4 on water demand and storage.', tag: 'UAE · Water', src: 'uae_water', so: 'New pitch trigger', fresh: true },
    { date: '26 Nov', title: 'UAE raises clean power target to 35% by 2031', text: 'Mitigation ambition up; delivery gap widens until emissions fall.', tag: 'UAE · Mitigation', src: 'uae_35' },
    { date: '22 Nov', title: 'COP31 in Antalya closes', text: 'Progress on implementation, but stalls on a range of key issues.', tag: 'Global', src: 'cop31' }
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
