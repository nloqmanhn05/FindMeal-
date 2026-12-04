

window.MAKAN_DATA = {
  locations: [
    'Cafe Lestari',
    'Kolej Dahlia Cafe',
    'Kolej 8 Food Court',
    'Kolej 12 Bistro'
  ],

  promos: [
    {
      eyebrow: 'Save 20%',
      title: 'Smart Campus Dining',
      desc: 'Upgrade your pass & discover verified stalls with exclusive discounts',
      cta: 'Explore Swaps',
      icon: 'lunch_dining',
      action: 'swap'
    },
    {
      eyebrow: 'Under RM4',
      title: 'Balanced Student Plates',
      desc: 'Add greens & protein to your usual Nasi Bujang at the exact same price',
      cta: 'View Smart Swaps',
      icon: 'eco',
      action: 'swap'
    },
    {
      eyebrow: 'Instant Pass',
      title: 'Skip the Lunch Queue',
      desc: 'Show your digital Order Card at the counter & pay via cash or QR',
      cta: 'Open Order Card',
      icon: 'receipt_long',
      action: 'order'
    }
  ],

  swapCatalog: [
    {
      id: 'ice',
      label: 'Ice',
      itemName: 'Ice (Ais Kosong)',
      keywords: ['ice', 'ais', 'ais kosong', 'water'],
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcxM5NzGtIRnwxrLTpZu-JAf4XAEN1GvovYou7TJMJUgVmo_IS7fOFUZRVTBtRGE40QH6moc68kWgG3iaOAblPEdOj4BAzKvlg_4zpZtfYlbz3sXRKZXRQBM1_Vgip0ww8IXJz0FtRgVMbGyIMCx5Mb0kmF_k93ne2_OsEMsgTsphzFvRKHPr7Wrx1V2FqzyMsOogMtX19OCUyZAGJw89eHSNyonfgLB7HQgJ0n07C',
      offers: [
        {
          id: 'ice-kak-som',
          stall: 'Shop A · Kak Som',
          price: 0.20,
          distanceM: 150,
          walkTime: '2 min walk (150m)',
          fromLandmark: 'From Main Hall',
          location: 'Cafe Lestari · Stall 02',
          prepTime: 'Ready now',
          servingText: '1 cup (Clean Tube Ice)',
          directions: 'Walk straight past the central fountain into Cafe Lestari; Stall 02 is on the left.',
          verifiedDate: 'Today'
        },
        {
          id: 'ice-k12',
          stall: 'Shop C · Kolej 12 Bistro',
          price: 0.20,
          distanceM: 290,
          walkTime: '4 min walk (290m)',
          fromLandmark: 'From Bus Stop',
          location: 'Kolej 12 Bistro · Ground Floor',
          prepTime: 'Ready now',
          servingText: '1 cup (Clean Tube Ice)',
          directions: 'Enter Kolej 12 lobby and turn left toward the drink counter.',
          verifiedDate: 'Today'
        },
        {
          id: 'ice-k8',
          stall: 'Shop B · Kolej 8 Corner',
          price: 0.50,
          distanceM: 380,
          walkTime: '5 min walk (380m)',
          fromLandmark: 'From Library',
          location: 'Kolej 8 Food Court · Stall 01',
          prepTime: 'Ready now',
          servingText: '1 cup (Clean Tube Ice)',
          directions: 'Follow the shaded path beside the sports court to Kolej 8 entrance.',
          verifiedDate: 'Today'
        }
      ]
    },
    {
      id: 'nasi-ayam',
      label: 'Nasi Ayam',
      itemName: 'Nasi Campur Ayam',
      keywords: ['nasi', 'ayam', 'chicken', 'rice', 'nasi campur'],
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHatVycH7I38HdF62QWUgRcCtXO5XngUCze3JD2SIfsZ0DEmbkxFdez0sn5EVBLYAtfSsnOXJUHIxJML8K_nPEJmSKMokpNGl4P58jQhBWu07a5PzvQMBHFEE_KQDfTuXujjo24kqDPhoTPoJRN41v3bIsZZ7QMFfLQ4WGP_d47eXMcFbeOkk7RkTEHV1VUaxZssOu2CBvJVfEmD0cyzNRFSRxa3M5SqVQxSiWXnQv',
      offers: [
        {
          id: 'nasi-dapur',
          stall: 'Dapur Mak Cik',
          price: 4.00,
          distanceM: 320,
          walkTime: '4 min walk (320m)',
          fromLandmark: 'From Library',
          location: 'Kolej Dahlia · Ground floor · Stall 04',
          prepTime: 'Fresh 3-5m',
          servingText: '1 serving (Ayam Kunyit + Greens)',
          directions: 'Enter via West Gate walkway, turn right past student lounge to Stall 04.',
          verifiedDate: 'Today'
        },
        {
          id: 'nasi-kak-som',
          stall: 'Kak Som',
          price: 4.50,
          distanceM: 150,
          walkTime: '2 min walk (150m)',
          fromLandmark: 'From Main Hall',
          location: 'Cafe Lestari · Stall 02',
          prepTime: 'Fresh 3-5m',
          servingText: '1 serving (Ayam Kunyit + Bayam)',
          directions: 'Walk straight past the central fountain into Cafe Lestari; Stall 02 is on the left.',
          verifiedDate: 'Today'
        },
        {
          id: 'nasi-k8',
          stall: 'Kolej 8 Corner',
          price: 5.00,
          distanceM: 380,
          walkTime: '5 min walk (380m)',
          fromLandmark: 'From Library',
          location: 'Kolej 8 Food Court · Stall 01',
          prepTime: 'Fresh 3-5m',
          servingText: '1 set (Steamed Rice + Half Ayam)',
          directions: 'Follow the shaded path beside the sports court to Kolej 8 entrance.',
          verifiedDate: 'Today'
        }
      ]
    },
    {
      id: 'roti-canai',
      label: 'Roti Canai',
      itemName: 'Roti Canai Telur',
      keywords: ['roti', 'roti canai', 'telur', 'dhal', 'bread'],
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHatVycH7I38HdF62QWUgRcCtXO5XngUCze3JD2SIfsZ0DEmbkxFdez0sn5EVBLYAtfSsnOXJUHIxJML8K_nPEJmSKMokpNGl4P58jQhBWu07a5PzvQMBHFEE_KQDfTuXujjo24kqDPhoTPoJRN41v3bIsZZ7QMFfLQ4WGP_d47eXMcFbeOkk7RkTEHV1VUaxZssOu2CBvJVfEmD0cyzNRFSRxa3M5SqVQxSiWXnQv',
      offers: [
        {
          id: 'roti-pak-din',
          stall: 'Warung Pak Din',
          price: 2.50,
          distanceM: 210,
          walkTime: '3 min walk (210m)',
          fromLandmark: 'From Library',
          location: 'Cafe Lestari · Stall 07',
          prepTime: 'Fresh 2-4m',
          servingText: '1 piece (Roti Telur + Dhal)',
          directions: 'Head down the covered walkway from Main Library towards the north wing.',
          verifiedDate: 'Today'
        },
        {
          id: 'roti-k12',
          stall: 'Kolej 12 Bistro',
          price: 2.80,
          distanceM: 290,
          walkTime: '4 min walk (290m)',
          fromLandmark: 'From Bus Stop',
          location: 'Kolej 12 Bistro · Ground Floor',
          prepTime: 'Fresh 2-4m',
          servingText: '1 piece (Roti Telur + Warm Dhal)',
          directions: 'Enter Kolej 12 lobby and turn left toward the open-air bistro griddle.',
          verifiedDate: 'Today'
        },
        {
          id: 'roti-dahlia',
          stall: 'Dahlia Mamak Corner',
          price: 3.20,
          distanceM: 340,
          walkTime: '4 min walk (340m)',
          fromLandmark: 'From Library',
          location: 'Kolej Dahlia · Stall 02',
          prepTime: 'Fresh 3-5m',
          servingText: '1 piece (Roti Telur + Sambal & Dhal)',
          directions: 'Enter via West Gate walkway and stop at the first counter on the left.',
          verifiedDate: 'Today'
        }
      ]
    },
    {
      id: 'teh-o-ais',
      label: 'Teh O Ais',
      itemName: 'Teh O Ais',
      keywords: ['teh', 'teh o', 'tea', 'drink', 'ais', 'ice'],
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDv85n1Hycug-IrPsgTwq0t-znvOdaY2oN9EdncosFeBxHSvI8Cxo30uEBAMHIO2zADAI1pFejzIjcqkMAY2dK0ge1zilLtP1qBXmCtxDyYez7ShSTMDfZVetzvS5BLblZ2cQgz9nrJfazEKOQxGwFYAXrFpc5ZbRX4o9kph97k1krTfMX2ePCEXYIO1ZvlmnVsR4eZzSLXtXCf8gqt_VUXrEuA6C5irVSsMJ1GWpQJ',
      offers: [
        {
          id: 'teh-kak-som',
          stall: 'Kak Som',
          price: 1.00,
          distanceM: 150,
          walkTime: '2 min walk (150m)',
          fromLandmark: 'From Main Hall',
          location: 'Cafe Lestari · Stall 02',
          prepTime: 'Ready 1-2m',
          servingText: '1 cup (Iced Tea Less Sugar)',
          directions: 'Walk straight past the central fountain into Cafe Lestari; Stall 02 is on the left.',
          verifiedDate: 'Today'
        },
        {
          id: 'teh-sayur',
          stall: 'Sayur Corner',
          price: 1.00,
          distanceM: 330,
          walkTime: '4 min walk (330m)',
          fromLandmark: 'From Library',
          location: 'Kolej Dahlia · Stall 06',
          prepTime: 'Ready 1-2m',
          servingText: '1 cup (Iced Tea)',
          directions: 'Enter via West Gate walkway, continue past Stall 04 to Sayur Corner.',
          verifiedDate: 'Today'
        },
        {
          id: 'teh-k12',
          stall: 'Kolej 12 Bistro',
          price: 1.50,
          distanceM: 290,
          walkTime: '4 min walk (290m)',
          fromLandmark: 'From Bus Stop',
          location: 'Kolej 12 Bistro · Ground Floor',
          prepTime: 'Ready 1-2m',
          servingText: '1 tall cup (Teh O Ais)',
          directions: 'Enter Kolej 12 lobby and turn left toward the drink counter.',
          verifiedDate: 'Today'
        }
      ]
    },
    {
      id: 'sup-bihun',
      label: 'Sup Bihun',
      itemName: 'Sup Bihun Telur',
      keywords: ['sup', 'bihun', 'soup', 'noodle', 'telur', 'chicken'],
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcxM5NzGtIRnwxrLTpZu-JAf4XAEN1GvovYou7TJMJUgVmo_IS7fOFUZRVTBtRGE40QH6moc68kWgG3iaOAblPEdOj4BAzKvlg_4zpZtfYlbz3sXRKZXRQBM1_Vgip0ww8IXJz0FtRgVMbGyIMCx5Mb0kmF_k93ne2_OsEMsgTsphzFvRKHPr7Wrx1V2FqzyMsOogMtX19OCUyZAGJw89eHSNyonfgLB7HQgJ0n07C',
      offers: [
        {
          id: 'sup-pak-din',
          stall: 'Warung Pak Din',
          price: 3.50,
          distanceM: 210,
          walkTime: '3 min walk (210m)',
          fromLandmark: 'From Library',
          location: 'Cafe Lestari · Stall 07',
          prepTime: 'Fresh 4-6m',
          servingText: '1 bowl (Bihun Soup + Egg + Sawi)',
          directions: 'Head down the covered walkway from Main Library towards the north wing.',
          verifiedDate: 'Today'
        },
        {
          id: 'sup-bonda',
          stall: 'Sup Bonda',
          price: 4.00,
          distanceM: 390,
          walkTime: '5 min walk (390m)',
          fromLandmark: 'From Library',
          location: 'Kolej 8 Food Court · Stall 03',
          prepTime: 'Fresh 4-5m',
          servingText: '1 bowl (Clear Chicken Broth + Greens)',
          directions: 'Enter Kolej 8 Food Court and head to the third counter on the right.',
          verifiedDate: 'Today'
        },
        {
          id: 'sup-selera',
          stall: 'Warung Selera',
          price: 4.20,
          distanceM: 200,
          walkTime: '3 min walk (200m)',
          fromLandmark: 'From Main Hall',
          location: 'Cafe Lestari · Stall 05',
          prepTime: 'Fresh 4-5m',
          servingText: '1 bowl (Bihun Soup + Chicken)',
          directions: 'Inside Cafe Lestari, walk to the middle island facing the courtyard.',
          verifiedDate: 'Today'
        }
      ]
    }
  ],

  meals: [
    {
      id: 'nasi-campur-ayam',
      name: 'Nasi Campur Ayam',
      fullName: 'Nasi Campur Ayam Kunyit + Sayur Bayam',
      stall: 'Kak Som',
      price: 4.50,
      section: 'explore',
      badge: 'High Protein',
      prepTime: 'Fresh 3-5m',
      servingText: '1 serving (Ayam Kunyit + Bayam)',
      location: 'UM Central Cafeteria · Stall 02',
      walkTime: '2 min walk (150m)',
      fromLandmark: 'From Main Hall',
      directions: 'Walk straight past the central fountain into UM Central Cafeteria; Kak Som is the second stall on the left.',
      verifiedDate: 'Today',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHatVycH7I38HdF62QWUgRcCtXO5XngUCze3JD2SIfsZ0DEmbkxFdez0sn5EVBLYAtfSsnOXJUHIxJML8K_nPEJmSKMokpNGl4P58jQhBWu07a5PzvQMBHFEE_KQDfTuXujjo24kqDPhoTPoJRN41v3bIsZZ7QMFfLQ4WGP_d47eXMcFbeOkk7RkTEHV1VUaxZssOu2CBvJVfEmD0cyzNRFSRxa3M5SqVQxSiWXnQv'
    },
    {
      id: 'sup-bihun-telur',
      name: 'Sup Bihun Telur',
      fullName: 'Sup Bihun Telur Dadar + Sawi Hijau',
      stall: 'Warung Pak Din',
      price: 3.80,
      section: 'explore',
      badge: 'Under RM4',
      prepTime: 'Fresh 4-6m',
      servingText: '1 bowl (Bihun Soup + Egg + Sawi)',
      location: 'UM Central Cafeteria · Stall 07',
      walkTime: '3 min walk (210m)',
      fromLandmark: 'From Library',
      directions: 'Head down the covered walkway from Main Library towards the north wing noodle counter.',
      verifiedDate: 'Today',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcxM5NzGtIRnwxrLTpZu-JAf4XAEN1GvovYou7TJMJUgVmo_IS7fOFUZRVTBtRGE40QH6moc68kWgG3iaOAblPEdOj4BAzKvlg_4zpZtfYlbz3sXRKZXRQBM1_Vgip0ww8IXJz0FtRgVMbGyIMCx5Mb0kmF_k93ne2_OsEMsgTsphzFvRKHPr7Wrx1V2FqzyMsOogMtX19OCUyZAGJw89eHSNyonfgLB7HQgJ0n07C'
    },
    {
      id: 'nasi-kukus-ayam',
      name: 'Nasi Kukus Ayam',
      fullName: 'Nasi Kukus Ayam Dara Half & Timun',
      stall: 'Kolej 8 Corner',
      price: 5.00,
      section: 'explore',
      badge: 'Filling Pick',
      prepTime: 'Fresh 3-5m',
      servingText: '1 set (Steamed Rice + Half Ayam)',
      location: 'Kolej 8 Food Court · Stall 01',
      walkTime: '5 min walk (380m)',
      fromLandmark: 'From Library',
      directions: 'Follow the shaded path beside the sports court to Kolej 8 entrance; Stall 01 is right by the corner.',
      verifiedDate: 'Today',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhSKg-nSwHEQU7VnjBKk1Kp9wYfkv3fZJo4Hbaj7AfNmxzgaTkMPRr8zZ7_8A4twV0wMvwwDNkcg-Vnoeiaab5w1KJ82a4WW1SNszK6pCzkWKoFQfhDyjTC9A9xUO5HyZUUWRinAKvJu5okEE9vImzZjVu-s8hfSYEnXDFrHjcBqYfBlP2Kh2Ns-LQxnRECJt-ic1ui96vdevZxt6WfaGym_39NCjFWGieCuOLDUFn'
    },
    {
      id: 'roti-canai-telur',
      name: 'Roti Canai Telur',
      fullName: 'Roti Canai Telur + Dhal',
      stall: 'Kolej 12 Bistro',
      price: 2.80,
      section: 'explore',
      badge: 'Under RM3',
      prepTime: 'Fresh 2-4m',
      servingText: '1 piece (Roti Telur + Warm Dhal)',
      location: 'Kolej 12 Bistro · Ground Floor',
      walkTime: '4 min walk (290m)',
      fromLandmark: 'From Bus Stop',
      directions: 'Enter Kolej 12 lobby and turn left toward the open-air bistro griddle.',
      verifiedDate: 'Today',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHatVycH7I38HdF62QWUgRcCtXO5XngUCze3JD2SIfsZ0DEmbkxFdez0sn5EVBLYAtfSsnOXJUHIxJML8K_nPEJmSKMokpNGl4P58jQhBWu07a5PzvQMBHFEE_KQDfTuXujjo24kqDPhoTPoJRN41v3bIsZZ7QMFfLQ4WGP_d47eXMcFbeOkk7RkTEHV1VUaxZssOu2CBvJVfEmD0cyzNRFSRxa3M5SqVQxSiWXnQv'
    },
    {
      id: 'rice-egg-greens',
      name: 'Rice, Egg & Greens',
      fullName: 'Rice, Egg & Greens',
      stall: 'Dapur Mak Cik',
      price: 4.00,
      section: 'swap',
      badge: 'Balanced',
      prepTime: 'Fresh 3-5m',
      servingText: '1 serving (Nasi Bujang + Greens)',
      location: 'Kolej Dahlia · Ground floor · Stall 04',
      walkTime: '4 min walk (320m)',
      fromLandmark: 'From Library',
      directions: 'Enter via West Gate walkway, turn right past student lounge to Stall 04.',
      verifiedDate: '2 Dec',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJT5q38YgDDcmgnC3lv60ZftHJYl8JK5hk4c9DmuhJFZLSW1fP8b0F0Soj-SaqVNAATcjl1dxbN3xV_EUIEIAMUVL9cXArhl1dB6pYyD6nfDSOEHGbds30DBXPwOcB46GXWNyo0py3LIT3y2KFxGLTFHjpeKgIa_GEih-uKxm5j-8ZmcTg_3r2gWnp_Oxdj6ayp2WioiH_niTL_HOlnTm_P1NpHzFeaBujnXL0qThN'
    },
    {
      id: 'tofu-veg-rice',
      name: 'Tofu & vegetable rice',
      fullName: 'Tofu & Vegetable Rice',
      stall: 'Sayur Corner',
      price: 4.00,
      section: 'swap',
      badge: 'Vegetables',
      prepTime: 'Fresh 3-4m',
      servingText: '1 serving (Braised Tofu + Stir-fry Greens)',
      location: 'Kolej Dahlia · Ground floor · Stall 06',
      walkTime: '4 min walk (330m)',
      fromLandmark: 'From Library',
      directions: 'Enter via West Gate walkway, continue past Stall 04 to the green-signed Sayur Corner.',
      verifiedDate: '2 Dec',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAhu54R2kcQaxReOPiKGcsLNpmWp53Cj0g-rfcYuD_9u4FA1cW5IFCaAqcsTurBDy0qIQHgsEgrfKolBpH3T2pjp9wCfMaoEFxPXfHdDYVHfAoNK-FFXJtgSOJdDP2EFH2eg-CsyKnFp9YW8FsSHxImCqUAHGDHlQ97-6IRX5LYtYnaE3JalqeA2G1WY7zjQSxP8B9Wu-8mcv1V3RkeWmeGbHmgxZC0brhsKPSC9oYr'
    },
    {
      id: 'tempeh-curry-rice',
      name: 'Tempeh curry & rice',
      fullName: 'Tempeh Curry & Rice',
      stall: 'Warung Selera',
      price: 4.00,
      section: 'swap',
      badge: 'Protein & Fiber',
      prepTime: 'Fresh 3-5m',
      servingText: '1 serving (Spiced Tempeh + Rice + Veg)',
      location: 'UM Central Cafeteria · Stall 05',
      walkTime: '3 min walk (200m)',
      fromLandmark: 'From Main Hall',
      directions: 'Inside UM Central Cafeteria, walk to the middle island facing the courtyard.',
      verifiedDate: '2 Dec',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDv85n1Hycug-IrPsgTwq0t-znvOdaY2oN9EdncosFeBxHSvI8Cxo30uEBAMHIO2zADAI1pFejzIjcqkMAY2dK0ge1zilLtP1qBXmCtxDyYez7ShSTMDfZVetzvS5BLblZ2cQgz9nrJfazEKOQxGwFYAXrFpc5ZbRX4o9kph97k1krTfMX2ePCEXYIO1ZvlmnVsR4eZzSLXtXCf8gqt_VUXrEuA6C5irVSsMJ1GWpQJ'
    },
    {
      id: 'chicken-soup-greens',
      name: 'Chicken soup & greens',
      fullName: 'Chicken Soup & Greens',
      stall: 'Sup Bonda',
      price: 4.00,
      section: 'swap',
      badge: 'Clear Soup',
      prepTime: 'Fresh 4-5m',
      servingText: '1 bowl (Clear Chicken Broth + Greens + Rice)',
      location: 'Kolej 8 Food Court · Stall 03',
      walkTime: '5 min walk (390m)',
      fromLandmark: 'From Library',
      directions: 'Enter Kolej 8 Food Court and head to the third counter on the right.',
      verifiedDate: '2 Dec',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDscAvWoSuRXuiknVwgluaqEbXYLNpFSgp92R0_t2UkwBei3_AlqZhnq5qLZHY0MPo0GxNQ0an65QZ8Xbl9NZ89OyjvsFUReaBp9pJ9fAdADvcKiBsNqi1GFcd6YBvu08MYGC045ea1Q6DrXQNjseNmC4iu-rNRl7yFr3oAPfpgc5XNA1Mu5IjZ_IX4szf-pWUh0ehrcjmyY_gNiuqObsS12DIBUk6r38V2PElahXnb'
    }
  ],

  addons: [
    { id: 'sambal', label: 'Extra Sambal +RM0.50', price: 0.50 },
    { id: 'teh-o-ais', label: 'Add Teh O Ais +RM1.00', price: 1.00 },
    { id: 'less-rice', label: 'Less Rice', price: 0.00 }
  ]
};
