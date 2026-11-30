// ============================================================================
// Complete Authentic Data Extracted from the 9 Files of Wat Khemavan (Boeng Snay)
// ============================================================================

export const MAIN_SECTIONS = [
  {
    id: 'budget_home',
    label: 'ថវិកា (Home)',
    icon: '🌊',
    subTabs: [
      { id: 'income_expense', label: 'ចំណូល-ចំណាយ (២៣ ខែ & ធនាគារ)', shortLabel: 'ចំណូល-ចំណាយ', icon: '💰' },
      { id: 'budget_request', label: 'ស្នើសុំថវិកាដំណាច់ខែ', shortLabel: 'ស្នើសុំថវិកា', icon: '📝' }
    ]
  },
  {
    id: 'admin_letters',
    label: 'លិខិតរដ្ឋបាល',
    icon: '📜',
    subTabs: [
      { id: 'transfer_authority', label: 'ផ្ទេរសិទ្ធិ (ចេតិយ)', shortLabel: 'ផ្ទេរសិទ្ធិ', icon: '🤝' },
      { id: 'general_request', label: 'ស្នើសុំ (ធ្វើចេតិយ)', shortLabel: 'ស្នើសុំ', icon: '📩' },
      { id: 'monk_disrobe', label: 'លិខិតលាចាកសិក្ខាបទ', shortLabel: 'លិខិតលាចាកសិក្ខាបទ', icon: '🙏' }
    ]
  },
  {
    id: 'ceremonies',
    label: 'ពិធីបុណ្យ',
    icon: '🪷',
    subTabs: [
      { id: 'pchum_ben', label: 'ភ្ជុំបិណ្ឌ (១៥ វេន & បេឡា)', shortLabel: 'ភ្ជុំបិណ្ឌ', icon: '🌾' },
      { id: 'cheng_meng', label: 'ឆេងម៉េង', shortLabel: 'ឆេងម៉េង', icon: '🕯️' },
      { id: 'khmer_new_year', label: 'ចូលឆ្នាំខ្មែរ (បេឡា ៣ ផ្នែក)', shortLabel: 'ចូលឆ្នាំខ្មែរ', icon: '🌴' },
      { id: 'kathin', label: 'កឋិនទាន (សាច់ប្រាក់ & QR)', shortLabel: 'កឋិន', icon: '☸️' }
    ]
  }
];

export const INITIAL_APP_STATE = {
  "updatedAt": "2026-11-28T14:15:00.000Z",
  "isHistoricalLocked": false,
  "organization": {
    "ministryOrProvince": "មន្ទីរធម្មការ និងសាសនាខេត្តកំពង់ចាម",
    "unitName": "គណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ) សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
    "docNumberPrefix": "លេខ៖ ....... វ.ខ.វ",
    "lunarDate": "ថ្ងៃពុធ ១២កើត ខែបុស្ស ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩",
    "solarDate": "វត្តខេមវ័ន (បឹងស្នាយ), ថ្ងៃទី៣១ ខែធ្នូ ឆ្នាំ២០២៥"
  },
  "incomeExpense": {
    "activeMonthKey": "តុលា ២០២៦",
    "viewSubMode": "monthly_ledger",
    "preparedBy": "ភិក្ខុ យូ ផានិត",
    "committeeChairman": "ជួន សាវ៉ាន",
    "approvedBy": "ព្រះគ្រូចៅអធិការវត្តខេមវ័ន (បឹងស្នាយ)",
    "monthsData": {
      "មករា ២០២៦": {
        "year": "2026",
        "label": "មករា ២០២៦",
        "openingRiel": 135047425,
        "openingUsd": 7838.58,
        "prevCumulativeIncomeRiel": 135047425,
        "prevCumulativeIncomeUsd": 7838.58,
        "prevCumulativeExpenseRiel": 0,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "1",
            "date": "31/01/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 690000,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "2",
            "date": "31/01/2026",
            "description": "ចំណូល ទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 803500,
            "incomeUsd": 100,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "1",
            "date": "31/01/2026",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2634600,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "2",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈតភ្លើង (ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 320000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "3",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈស្មាច់ (ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 110000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "4",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈតទឹក (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 28000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "5",
            "date": "31/01/2026",
            "description": "ជួសជុលរម៉ក (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 40000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "6",
            "date": "31/01/2026",
            "description": "ទិញសោរស្នែង (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 92000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "7",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈតទឹក (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 66000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "8",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈអនាម័យ​(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 28000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "9",
            "date": "31/01/2026",
            "description": "ដឹកអុស(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 340000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "10",
            "date": "31/01/2026",
            "description": "ទិញសម្ភារៈតទឹក(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 21500,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "11",
            "date": "31/01/2026",
            "description": "ផ្សារដែកធ្វើអាងត្រាំឈើ (លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 560000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "12",
            "date": "31/01/2026",
            "description": "តង់លាត (លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 162000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "13",
            "date": "31/01/2026",
            "description": "គ្រឿងត្រាំឈើ​(លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 20500,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "14",
            "date": "31/01/2026",
            "description": "គ្រឿងត្រាំឈើ​(លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 70000,
            "expenseUsd": 0
          },
          {
            "id": "m-24",
            "voucherNo": "15",
            "date": "31/01/2026",
            "description": "ទិញឈើធ្វើពិដាន (វត្ត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 7000
          }
        ],
        "bankDepositRiel": 1493500,
        "bankDepositUsd": 300,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2634600,
            "amountUsd": 0,
            "note": "(បានចំណាយ)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ទិញសម្ភារៈតភ្លើង (ព្រះអង្គសុខណូវ)",
            "amountRiel": 320000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "ទិញសម្ភារៈស្មាច់ (ព្រះអង្គសុខណូវ)",
            "amountRiel": 110000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "ទិញសម្ភារៈតទឹក (តាថុន)",
            "amountRiel": 28000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ជួសជុលរម៉ក (តាថុន)",
            "amountRiel": 40000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ទិញសោរស្នែង (លោកគ្រូវ៉ាន)",
            "amountRiel": 92000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ទិញសម្ភារៈតទឹក (លោកគ្រូវ៉ាន)",
            "amountRiel": 66000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "ទិញសម្ភារៈអនាម័យ​(លោកគ្រូវ៉ាន)",
            "amountRiel": 28000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-17",
            "description": "ដឹកអុស(លោកគ្រូវ៉ាន)",
            "amountRiel": 340000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-18",
            "description": "ទិញសម្ភារៈតទឹក(លោកគ្រូវ៉ាន)",
            "amountRiel": 21500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-19",
            "description": "ផ្សារដែកធ្វើអាងត្រាំឈើ (លោកគ្រូធំ)",
            "amountRiel": 560000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-20",
            "description": "តង់លាត (លោកគ្រូធំ)",
            "amountRiel": 162000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-21",
            "description": "គ្រឿងត្រាំឈើ​(លោកគ្រូធំ)",
            "amountRiel": 20500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-22",
            "description": "គ្រឿងត្រាំឈើ​(លោកគ្រូធំ)",
            "amountRiel": 70000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-23",
            "description": "ទិញឈើធ្វើពិដាន (វត្ត)",
            "amountRiel": 0,
            "amountUsd": 7000,
            "note": "(បានចំណាយ)",
            "alreadyPaid": true
          }
        ]
      },
      "កុម្ភៈ ២០២៦": {
        "year": "2026",
        "label": "កុម្ភៈ ២០២៦",
        "openingRiel": 132048325,
        "openingUsd": 1138.58,
        "prevCumulativeIncomeRiel": 136540925,
        "prevCumulativeIncomeUsd": 8138.58,
        "prevCumulativeExpenseRiel": 4492600,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "3",
            "date": "28/02/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 550000,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "4",
            "date": "28/02/2026",
            "description": "ចំណូល ទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 366500,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "16",
            "date": "28/02/2026",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2535300,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "17",
            "date": "28/02/2026",
            "description": "បុណ្យសព លោក ផាន់ សុផៃ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "18",
            "date": "28/02/2026",
            "description": "បុណ្យសព កុមារី ស៊ាម ស៊ាងហ័រ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "19",
            "date": "28/02/2026",
            "description": "សម្ភារៈតភ្លើង(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 259000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 916500,
        "bankDepositUsd": 200,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2535300,
            "amountUsd": 0,
            "note": "(បានចំណាយ)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "បុណ្យសព លោក ផាន់ សុផៃ(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "បុណ្យសព កុមារី ស៊ាម ស៊ាងហ័រ(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "សម្ភារៈតភ្លើង(តាថុន)",
            "amountRiel": 259000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "មីនា ២០២៦": {
        "year": "2026",
        "label": "មីនា ២០២៦",
        "openingRiel": 129970525,
        "openingUsd": 1338.58,
        "prevCumulativeIncomeRiel": 137457425,
        "prevCumulativeIncomeUsd": 8338.58,
        "prevCumulativeExpenseRiel": 7486900,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "5",
            "date": "28/02/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 570000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "20",
            "date": "28/02/2026",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1851300,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 570000,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 1851300,
            "amountUsd": 0,
            "note": "(បានចំណាយ)",
            "alreadyPaid": true
          }
        ]
      },
      "មេសា ២០២៦": {
        "year": "2026",
        "label": "មេសា ២០២៦",
        "openingRiel": 128689225,
        "openingUsd": 1338.58,
        "prevCumulativeIncomeRiel": 138027425,
        "prevCumulativeIncomeUsd": 8338.58,
        "prevCumulativeExpenseRiel": 9338200,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "6",
            "date": "30/04/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 190000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "7",
            "date": "30/04/2026",
            "description": "ចំណូលកសាងឆេងម៉េង",
            "type": "income",
            "incomeRiel": 13469000,
            "incomeUsd": 90,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "8",
            "date": "30/04/2026",
            "description": "ចំណូលកសាងបុណ្យចូលឆ្នាំ",
            "type": "income",
            "incomeRiel": 4467000,
            "incomeUsd": 51,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "9",
            "date": "30/04/2026",
            "description": "ចំណូលពីរដ្ឋមន្រ្តីក្រសួងធម្មការ",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 1500,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "10",
            "date": "30/04/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 1197400,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "21",
            "date": "30/04/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2368800,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "22",
            "date": "30/04/2026",
            "description": "ចំណាយក្នុងរដូវឆេងម៉េង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1062000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "23",
            "date": "30/04/2026",
            "description": "ចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 669500,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "24",
            "date": "30/04/2026",
            "description": "ចូលបុណ្យសព ណុបសាអែម (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "25",
            "date": "30/04/2026",
            "description": "ចូលបុណ្យសព យាយ ស្រឿន(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "26",
            "date": "30/04/2026",
            "description": "ចូលបុណ្យសព ចៅយាយសាយ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "27",
            "date": "30/04/2026",
            "description": "ចូលបុណ្យសព យាយតុំ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 19323400,
        "bankDepositUsd": 1641,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2368800,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយក្នុងរដូវឆេងម៉េង",
            "amountRiel": 1062000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ",
            "amountRiel": 669500,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-12",
            "description": "ចូលបុណ្យសព ណុបសាអែម (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ចូលបុណ្យសព យាយ ស្រឿន(គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ចូលបុណ្យសព ចៅយាយសាយ (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ចូលបុណ្យសព យាយតុំ (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "(បានចំណាយ)",
            "alreadyPaid": false
          }
        ]
      },
      "ឧសភា ២០២៦": {
        "year": "2026",
        "label": "ឧសភា ២០២៦",
        "openingRiel": 143512325,
        "openingUsd": 2979.58,
        "prevCumulativeIncomeRiel": 157350825,
        "prevCumulativeIncomeUsd": 9979.58,
        "prevCumulativeExpenseRiel": 13838500,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "11",
            "date": "31/05/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 1440000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "12",
            "date": "31/05/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 1112500,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "28",
            "date": "31/05/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3072600,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "29",
            "date": "31/05/2026",
            "description": "ទិញក្រដាស១កេស+សម្ភារៈការិយាល័យ(ផានិត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 125600,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "30",
            "date": "31/05/2026",
            "description": "ទិញសម្ភារៈជួសជុលបង្គន់(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 120000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "31",
            "date": "31/05/2026",
            "description": "សម្ភារៈបន្ទប់ទឹក + ម៉ូទ័រជំរុញទឹក(ព្រះអង្គឃ្លី)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 309000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "32",
            "date": "31/05/2026",
            "description": "ចូលបុណ្យសព យាយស្រ៊ាង (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "33",
            "date": "31/05/2026",
            "description": "ចូលបុណ្យសព តាវ៉ាន់ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 2552500,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "amountRiel": 3072600,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ទិញក្រដាស១កេស+សម្ភារៈការិយាល័យ(ផានិត)",
            "amountRiel": 125600,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "ទិញសម្ភារៈជួសជុលបង្គន់(ព្រះអង្គសុខណូវ)",
            "amountRiel": 120000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "សម្ភារៈបន្ទប់ទឹក + ម៉ូទ័រជំរុញទឹក(ព្រះអង្គឃ្លី)",
            "amountRiel": 309000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ចូលបុណ្យសព យាយស្រ៊ាង (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ចូលបុណ្យសព តាវ៉ាន់ (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "មិថុនា ២០២៦": {
        "year": "2026",
        "label": "មិថុនា ២០២៦",
        "openingRiel": 142237625,
        "openingUsd": 2979.58,
        "prevCumulativeIncomeRiel": 159903325,
        "prevCumulativeIncomeUsd": 9979.58,
        "prevCumulativeExpenseRiel": 17665700,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "13",
            "date": "30/06/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 1285000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "14",
            "date": "30/06/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 769500,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "34",
            "date": "30/06/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3335400,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "35",
            "date": "30/06/2026",
            "description": "ទិញទូរដាក់កាមេរ៉ា+ជួលជុលកាមេរ៉ា(ផានិត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 315000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "36",
            "date": "30/06/2026",
            "description": "ទិញទឹកថ្នាំម៉ាស៊ីនព្រីន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 68000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "37",
            "date": "30/06/2026",
            "description": "កែជើងធុងបាស៤គ្រាប់(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 140000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "38",
            "date": "30/06/2026",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 242500,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "39",
            "date": "30/06/2026",
            "description": "រនាប+រម៉ក(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 135000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "40",
            "date": "30/06/2026",
            "description": "ជួសជុលរម៉ក(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 90000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "41",
            "date": "30/06/2026",
            "description": "ទិញថ្នាំស្មៅលាយ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 90000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "42",
            "date": "30/06/2026",
            "description": "កាត់ដើមឈើ(លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 488000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "43",
            "date": "30/06/2026",
            "description": "សំបុត្របុណ្យ(សុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 75000,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "44",
            "date": "30/06/2026",
            "description": "ទិញ​ម៉ាស៊ីនកំណត់ពេលបើកបិទភ្លើង(សុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 62600,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "45",
            "date": "30/06/2026",
            "description": "ធ្វើជើងអាសនៈ(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 333000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "46",
            "date": "30/06/2026",
            "description": "ចូលបុណ្យសព តាកុច (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "47",
            "date": "30/06/2026",
            "description": "ចូលបុណ្យសព តាជុន (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 2054500,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "amountRiel": 3335400,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ទិញទូរដាក់កាមេរ៉ា+ជួលជុលកាមេរ៉ា(ផានិត)",
            "amountRiel": 315000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "ទិញទឹកថ្នាំម៉ាស៊ីនព្រីន",
            "amountRiel": 68000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "កែជើងធុងបាស៤គ្រាប់(តាថុន)",
            "amountRiel": 140000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ(តាថុន)",
            "amountRiel": 242500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "រនាប+រម៉ក(តាថុន)",
            "amountRiel": 135000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ជួសជុលរម៉ក(តាថុន)",
            "amountRiel": 90000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "ទិញថ្នាំស្មៅលាយ(តាថុន)",
            "amountRiel": 90000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-17",
            "description": "កាត់ដើមឈើ(លោកគ្រូធំ)",
            "amountRiel": 488000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-18",
            "description": "សំបុត្របុណ្យ(សុខណូវ)",
            "amountRiel": 75000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-19",
            "description": "ទិញ​ម៉ាស៊ីនកំណត់ពេលបើកបិទភ្លើង(សុខណូវ)",
            "amountRiel": 62600,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-20",
            "description": "ធ្វើជើងអាសនៈ(គ្រូវ៉ាន)",
            "amountRiel": 333000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-21",
            "description": "ចូលបុណ្យសព តាកុច (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-22",
            "description": "ចូលបុណ្យសព តាជុន (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "កក្កដា ២០២៦": {
        "year": "2026",
        "label": "កក្កដា ២០២៦",
        "openingRiel": 138717625,
        "openingUsd": 2979.58,
        "prevCumulativeIncomeRiel": 161957825,
        "prevCumulativeIncomeUsd": 9979.58,
        "prevCumulativeExpenseRiel": 23240200,
        "prevCumulativeExpenseUsd": 7000,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "15",
            "date": "31/07/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 700000,
            "incomeUsd": 500,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "16",
            "date": "31/07/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 825000,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "17",
            "date": "31/07/2026",
            "description": "ចំណូលពីបុណ្យចូលព្រះវស្សា",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 385,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "48",
            "date": "31/07/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3084200,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "49",
            "date": "31/07/2026",
            "description": "កាត់ដើមឈើ(ផានិត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 40000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "50",
            "date": "31/07/2026",
            "description": "កាត់ដើមឈើ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 120000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "51",
            "date": "31/07/2026",
            "description": "ចូលបុណ្យសព ផៃយ៉ា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "52",
            "date": "31/07/2026",
            "description": "ចូលបុណ្យសព យាយយ៉ាវ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "53",
            "date": "31/07/2026",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ និងជួសជុលបង្គន់(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 374000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "54",
            "date": "31/07/2026",
            "description": "ទិញថ្នាំកណ្តៀរ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 60000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "55",
            "date": "31/07/2026",
            "description": "ទិញកម្រាលព្រះសង្ឃគង់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 180000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "56",
            "date": "31/07/2026",
            "description": "ចំណាយគូសប្លង់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 1000
          },
          {
            "id": "m-20",
            "voucherNo": "57",
            "date": "31/07/2026",
            "description": "ទិញខ្ទះអាំងសាច់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 385
          }
        ],
        "bankDepositRiel": 1525000,
        "bankDepositUsd": 1085,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "amountRiel": 3084200,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "កាត់ដើមឈើ(ផានិត)",
            "amountRiel": 40000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "កាត់ដើមឈើ(លោកគ្រូវ៉ាន)",
            "amountRiel": 120000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "ចូលបុណ្យសព ផៃយ៉ា(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ចូលបុណ្យសព យាយយ៉ាវ(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ និងជួសជុលបង្គន់(តាថុន)",
            "amountRiel": 374000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ទិញថ្នាំកណ្តៀរ(តាថុន)",
            "amountRiel": 60000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "ទិញកម្រាលព្រះសង្ឃគង់",
            "amountRiel": 180000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-17",
            "description": "ចំណាយគូសប្លង់",
            "amountRiel": 0,
            "amountUsd": 1000,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-18",
            "description": "ទិញខ្ទះអាំងសាច់",
            "amountRiel": 0,
            "amountUsd": 385,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          }
        ]
      },
      "សីហា ២០២៦": {
        "year": "2026",
        "label": "សីហា ២០២៦",
        "openingRiel": 136184425,
        "openingUsd": 2679.58,
        "prevCumulativeIncomeRiel": 163482825,
        "prevCumulativeIncomeUsd": 11064.58,
        "prevCumulativeExpenseRiel": 27298400,
        "prevCumulativeExpenseUsd": 8385,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "18",
            "date": "30/08/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 1970000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "19",
            "date": "30/08/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 934000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "58",
            "date": "30/08/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3261600,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "59",
            "date": "30/08/2026",
            "description": "ចំណាយធ្វើបន្ទប់ និងបង្គន់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 14000000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "60",
            "date": "30/08/2026",
            "description": "ជួសជុលការ៉ូឡា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 50000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "61",
            "date": "30/08/2026",
            "description": "ចូលបុណ្យសព ស៊ាង វាសនា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "62",
            "date": "30/08/2026",
            "description": "ជួសជុលកុំព្យូរទ័រ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 120000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 2904000,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "amountRiel": 3261600,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយធ្វើបន្ទប់ និងបង្គន់",
            "amountRiel": 14000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ជួសជុលការ៉ូឡា(លោកគ្រូវ៉ាន)",
            "amountRiel": 50000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "ចូលបុណ្យសព ស៊ាង វាសនា(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ជួសជុលកុំព្យូរទ័រ",
            "amountRiel": 120000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "កញ្ញា ២០២៦": {
        "year": "2026",
        "label": "កញ្ញា ២០២៦",
        "openingRiel": 121556825,
        "openingUsd": 2679.58,
        "prevCumulativeIncomeRiel": 166386825,
        "prevCumulativeIncomeUsd": 11064.58,
        "prevCumulativeExpenseRiel": 44830000,
        "prevCumulativeExpenseUsd": 8385,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "20",
            "date": "30/09/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 700000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "21",
            "date": "30/09/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 1446500,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "63",
            "date": "30/09/2026",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3715000,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "64",
            "date": "30/09/2026",
            "description": "ចំណាយចូលបុណ្យសពយាយតុំ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "65",
            "date": "30/09/2026",
            "description": "ចំណាយចូលបុណ្យសពកូនតាសួគ៌ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 2146500,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើង​ប្រចាំខែ",
            "amountRiel": 3715000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយចូលបុណ្យសពយាយតុំ (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "ចំណាយចូលបុណ្យសពកូនតាសួគ៌ (គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "តុលា ២០២៦": {
        "year": "2026",
        "label": "តុលា ២០២៦",
        "openingRiel": 119788325,
        "openingUsd": 2679.58,
        "prevCumulativeIncomeRiel": 168533325,
        "prevCumulativeIncomeUsd": 11064.58,
        "prevCumulativeExpenseRiel": 48745000,
        "prevCumulativeExpenseUsd": 8385,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "22",
            "date": "31/10/2026",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 59837000,
            "incomeUsd": 10145,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "23",
            "date": "31/10/2026",
            "description": "ចំណូលទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 705500,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "24",
            "date": "31/10/2026",
            "description": "ចំណូលពីបុណ្យចាប់ស្លាក",
            "type": "income",
            "incomeRiel": 2860000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "17",
            "date": "31/10/2026",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3583600,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "66",
            "date": "31/10/2026",
            "description": "ចំណាយចាក់បេតុង២ដង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 6000
          },
          {
            "id": "m-13",
            "voucherNo": "67",
            "date": "31/10/2026",
            "description": "ទិញឧបករណ៍ឆៃយ៉ាំរួមទាំងចង្ហាន់(អង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3440000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "68",
            "date": "31/10/2026",
            "description": "ទិញខ្សែភ្លើង(អង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1496500,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "69",
            "date": "31/10/2026",
            "description": "ទិញខ្សាច់ពីឡាន(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 180000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "70",
            "date": "31/10/2026",
            "description": "ទិញខ្សែរភ្លើង(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 333300,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "71",
            "date": "31/10/2026",
            "description": "ចូលបុណ្យសពឧ.ស​កាន ម៉ុក(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "72",
            "date": "31/10/2026",
            "description": "ចូលបុណ្យសពឧ.សិ ​ខួន សុធា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 63402500,
        "bankDepositUsd": 10145,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 3583600,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយចាក់បេតុង២ដង",
            "amountRiel": 0,
            "amountUsd": 6000,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ទិញឧបករណ៍ឆៃយ៉ាំរួមទាំងចង្ហាន់(អង្គកូវ)",
            "amountRiel": 3440000,
            "amountUsd": 0,
            "note": "(បានទូទាត់ និងខ្វះ)",
            "alreadyPaid": true,
            "remainingRiel": 580000
          },
          {
            "id": "eom-12",
            "description": "ទិញខ្សែភ្លើង(អង្គកូវ)",
            "amountRiel": 1496500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ទិញខ្សាច់ពីឡាន(លោកគ្រូវ៉ាន)",
            "amountRiel": 180000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ទិញខ្សែរភ្លើង(លោកគ្រូវ៉ាន)",
            "amountRiel": 333300,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ចូលបុណ្យសពឧ.ស​កាន ម៉ុក(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "ចូលបុណ្យសពឧ.សិ ​ខួន សុធា(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "មករា ២០២៥": {
        "year": "2025",
        "label": "មករា ២០២៥",
        "openingRiel": 53738739,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 0,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 0,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "1",
            "date": "31/01/2025",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 200000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "2",
            "date": "31/01/2025",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 1805,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "3",
            "date": "31/01/2025",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "4",
            "date": "31/01/2025",
            "description": "ចំណូល ទឹក+ភ្លើង",
            "type": "income",
            "incomeRiel": 1205000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "1",
            "date": "31/01/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2386400,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "2",
            "date": "31/01/2025",
            "description": "ចំណាយធ្វើកំណល់ទូក ង (ជាងរ៉ន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1000000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "3",
            "date": "31/01/2025",
            "description": "ចំណាយទិញសោរទ្វា សាលាធម្មសភា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 88000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "4",
            "date": "31/01/2025",
            "description": "ចំណាយទិញច្រាសបង្គន់+សាំង+ជួលកាប់ឫស្សី",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 58000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "5",
            "date": "31/01/2025",
            "description": "ចំណាយជួលកាត់អុស",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 120000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "6",
            "date": "31/01/2025",
            "description": "ចូលបុណ្យសព ២កន្លែង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "កុម្ភៈ ២០២៥": {
        "year": "2025",
        "label": "កុម្ភៈ ២០២៥",
        "openingRiel": 59311339,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 329145288,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 269833949,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "5",
            "date": "28/02/2025",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 190000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "6",
            "date": "28/02/2025",
            "description": "ចំណូលភ្លើងប្រចាំខែ",
            "type": "income",
            "incomeRiel": 380000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "7",
            "date": "28/02/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2407500,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "8",
            "date": "28/02/2025",
            "description": "ចំណាយតបណ្តាញទឹក​(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 143000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "9",
            "date": "28/02/2025",
            "description": "ចំណាយទិញសម្ភារៈ បន្ទប់ទឹកនិងចង្ក្រាន្តបាយ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 43000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "10",
            "date": "28/02/2025",
            "description": "ចំណាយចូលបុណ្យសព ២កន្លែង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "11",
            "date": "28/02/2025",
            "description": "ចំណាយជូនតាឡូញ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "មីនា ២០២៥": {
        "year": "2025",
        "label": "មីនា ២០២៥",
        "openingRiel": 56987839,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 329715288,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 272727449,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "7",
            "date": "31/03/2025",
            "description": "ចំណូលកសាងទូទៅ",
            "type": "income",
            "incomeRiel": 790000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "8",
            "date": "31/03/2025",
            "description": "ចំណូលភ្លើងប្រចាំខែ",
            "type": "income",
            "incomeRiel": 853700,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "12",
            "date": "31/03/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1497200,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "13",
            "date": "31/03/2025",
            "description": "ចំណាយទិញម៉ាស៊ីនកាត់ឈើ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1860000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "14",
            "date": "31/03/2025",
            "description": "ចំណាយធ្វើបណ្ណកសាង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 8000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "15",
            "date": "31/03/2025",
            "description": "ចំណាយទិញសម្ភារៈ ៣វិក្ក័យបត្រ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 581200,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "16",
            "date": "31/03/2025",
            "description": "ចំណាយទិញដែកជ្រុង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 215000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "17",
            "date": "31/03/2025",
            "description": "ចំណាយទិញដែកមូល",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 56500,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "18",
            "date": "31/03/2025",
            "description": "ចំណាយទិញកុងទ័រទឹក",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 32000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "19",
            "date": "31/03/2025",
            "description": "ចំណាយទិញសាំង ១០លីត្រ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 40000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "20",
            "date": "31/03/2025",
            "description": "ចំណាយកាប់ព្រៃតាមរបងវត្ត",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 70000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "21",
            "date": "31/03/2025",
            "description": "ចំណាយព្រីនប៉ាណូ ៣ផ្ទាំង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 307800,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "22",
            "date": "31/03/2025",
            "description": "ប្រាក់ចំណាយធ្វើម៉ាស៊ីនកាត់ស្មៅ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 45000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "23",
            "date": "31/03/2025",
            "description": "ចំណាយតបណ្តាញទឹក​(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 17000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "24",
            "date": "31/03/2025",
            "description": "ចំណាយសងសម្ភារៈ ចាន់ សុខុម",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 42500,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "25",
            "date": "31/03/2025",
            "description": "ចំណាយលើព្រះអង្គហ៊លទិញសម្ភារៈ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 63000,
            "expenseUsd": 0
          },
          {
            "id": "m-24",
            "voucherNo": "26",
            "date": "31/03/2025",
            "description": "ចំណាយលើព្រះអង្គហ៊លទិញសម្ភារៈ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 50000,
            "expenseUsd": 0
          },
          {
            "id": "m-25",
            "voucherNo": "27",
            "date": "31/03/2025",
            "description": "ទិញសោរ+ធុងទឹក+ម៉ូតូឌុប",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 68000,
            "expenseUsd": 0
          },
          {
            "id": "m-26",
            "voucherNo": "28",
            "date": "31/03/2025",
            "description": "ចំណាយទិញកណ្តៀវ+ពូថៅ+កាំបិត+ស្បូវ+លួស+ដែកគោល",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 267000,
            "expenseUsd": 0
          },
          {
            "id": "m-27",
            "voucherNo": "29",
            "date": "31/03/2025",
            "description": "ចំណាយទិញថ្នាំទឹកមាស+ជក់+ក្បាលបាញ់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 78000,
            "expenseUsd": 0
          },
          {
            "id": "m-28",
            "voucherNo": "30",
            "date": "31/03/2025",
            "description": "ចំណាយទិញទឹកសាប៊ូលាងការ៉ូ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 32000,
            "expenseUsd": 0
          },
          {
            "id": "m-29",
            "voucherNo": "31",
            "date": "31/03/2025",
            "description": "ចំណាយសងចែយ័ន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 104500,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "ដើមខែមេសា ២០២៥": {
        "year": "2025",
        "label": "ដើមខែមេសា ២០២៥",
        "openingRiel": 53196839,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 331358988,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 278162149,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "9",
            "date": "20/04/2025",
            "description": "ចំណូលកសាង ឆេងម៉េង ជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 11525000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "10",
            "date": "20/04/2025",
            "description": "ចំណូលកសាង ឆេងម៉េង ជាប្រាក់ដុល្លា",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 1060,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "11",
            "date": "20/04/2025",
            "description": "ចំណូលបានពីចូលឆ្នាំ ជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 4176000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "12",
            "date": "20/04/2025",
            "description": "ចំណូលបានពីចូលឆ្នាំ ជាប្រាក់ដុល្លា",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "32",
            "date": "20/04/2025",
            "description": "ចំណាយព្រីនបដាចូលឆ្នាំ ៣ផ្ទាំង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 220000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "33",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយទិញស្លឹកត្នោត",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 45000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "34",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយសម្រាប់ទិញភេសជ្ជៈសម្រាប់អ្នកជួយ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "35",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយទិញស្នោរ១ហ៊ុន +២ហ៊ុន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 27500,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "36",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយទិញស្នោរ ថ្នាំលាបស្នោរ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200500,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "37",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយទិញស្នោរ​១,៥ហ៊ុន +៣ហ៊ុន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 35200,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "38",
            "date": "20/04/2025",
            "description": "ប្រាក់ចំណាយទិញខ្សាច់២ឡាន ពូនភ្នំខ្សាច់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 140000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "39",
            "date": "20/04/2025",
            "description": "ប្រាក់ឧបត្ថម្ភសពលោក ងិន ញ៉",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "40",
            "date": "20/04/2025",
            "description": "ប្រាក់ឧបត្ថម្ភសពលោក ខុន ខេមរិទ្ធ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "ចុងខែមេសា ២០២៥": {
        "year": "2025",
        "label": "ចុងខែមេសា ២០២៥",
        "openingRiel": 72869639,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 352099988,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 279230349,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "13",
            "date": "30/04/2025",
            "description": "ចំណូលកសាងទូទៅជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 600000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "14",
            "date": "30/04/2025",
            "description": "ចំណូលភ្លើងប្រចាំខែ",
            "type": "income",
            "incomeRiel": 729000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "15",
            "date": "30/04/2025",
            "description": "ចំណូលកសាងទូទៅជាប្រាក់ដុល្លា",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 300,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "41",
            "date": "30/04/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1966700,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "42",
            "date": "30/04/2025",
            "description": "ចំណាយទិញសម្ភារៈចូលឆ្នាំ (យួន រ៉ាយុត្ត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 106000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "43",
            "date": "30/04/2025",
            "description": "ចំណាយទិញលួស+ពិដាន(គ្រុយ សាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 138000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "44",
            "date": "30/04/2025",
            "description": "ចំណាយជួសជុលសាលារៀន (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 220000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "45",
            "date": "30/04/2025",
            "description": "ចំណាយប្តូរគ្រឿងបន្លាស់ម៉ាស៊ីនបាញ់ស្មៅ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 40000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "46",
            "date": "30/04/2025",
            "description": "ចំណាយប្តូរគ្រឿងបន្លាស់ម៉ាស៊ីនកាត់ស្មៅ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 50000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "47",
            "date": "30/04/2025",
            "description": "ចំណាយទិញគ្រឿងអគ្គិសនី(អ៊ីន សុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3680000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "ឧសភា ២០២៥": {
        "year": "2025",
        "label": "ឧសភា ២០២៥",
        "openingRiel": 69197939,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 354628988,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 285431049,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "16",
            "date": "31/05/2025",
            "description": "ចំណូលកសាងជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 1000000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "17",
            "date": "31/05/2025",
            "description": "ចំណូលកសាងជាប្រាក់ដុល្លា",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 700,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "18",
            "date": "31/05/2025",
            "description": "ចំណូលកសាងពិដាន",
            "type": "income",
            "incomeRiel": 400000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "19",
            "date": "31/05/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 800000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "47",
            "date": "31/05/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2482700,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "48",
            "date": "31/05/2025",
            "description": "ប្រាក់ចំណាយលើព្រះអង្គកូវ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 512000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "49",
            "date": "31/05/2025",
            "description": "ប្រាក់ចំណាយលើតាថុនទិញសាំង១៥លីត្រ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 60000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "50",
            "date": "31/05/2025",
            "description": "ប្រាក់ចំណាយទិញធុងទឹក (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 30000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "51",
            "date": "31/05/2025",
            "description": "ចំណាយទិញធុងទឹក+ស្លាបព្រា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 92000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "52",
            "date": "31/05/2025",
            "description": "ទិញសម្ភារៈលាងដៃ (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 46000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "53",
            "date": "31/05/2025",
            "description": "ប្រាក់ចំណាយជូនតាឡូញ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "54",
            "date": "31/05/2025",
            "description": "ប្រាក់ចំណាយចូលបុណ្យសព យាយ ញ៉ែម",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "មិថុនា ២០២៥": {
        "year": "2025",
        "label": "មិថុនា ២០២៥",
        "openingRiel": 70775239,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 359628988,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 288853749,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "20",
            "date": "30/06/2025",
            "description": "ចំណូលកសាងជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 300000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "21",
            "date": "30/06/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 1120000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "55",
            "date": "30/06/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2976300,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "56",
            "date": "30/06/2025",
            "description": "ប្រាក់ចំណាយលើព្រះអង្គកូវ ទិញម៉ាស៊ីនព្រីន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 631000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "57",
            "date": "30/06/2025",
            "description": "ប្រាក់ចំណាយទិញអុស (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "58",
            "date": "30/06/2025",
            "description": "ប្រាក់ចំណាយជួសជុលម៉ាស៊ីនកាត់ស្មៅ (តាខុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 70000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "59",
            "date": "30/06/2025",
            "description": "ចំណាយទិញអំពូលភ្លើងនិងសម្ភារៈភ្លើង(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 316000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "60",
            "date": "30/06/2025",
            "description": "ទិញសាំងនិងខ្សែកាត់ស្មៅ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 30000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "61",
            "date": "30/06/2025",
            "description": "ប្រាក់ចំណាយចូលបុណ្យសព ឆន សុខជា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "កក្កដា ២០២៥": {
        "year": "2025",
        "label": "កក្កដា ២០២៥",
        "openingRiel": 67871939,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 361048988,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 293177049,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "22",
            "date": "31/07/2025",
            "description": "ចំណូលកសាងជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 1207000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "23",
            "date": "31/07/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 2940500,
            "incomeUsd": 100,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "62",
            "date": "31/07/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2641100,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "63",
            "date": "31/07/2025",
            "description": "ប្រាក់ចំណាយទិញសម្ភារៈអនាម័យ (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 38500,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "64",
            "date": "31/07/2025",
            "description": "ប្រាក់ចំណាយទិញសម្ភារៈជួសជុលទ្វារ+សាំង(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 212500,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "65",
            "date": "31/07/2025",
            "description": "ប្រាក់ចំណាយទិញថ្នាំបាញ់ស្មៅ (តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "66",
            "date": "31/07/2025",
            "description": "ចំណាយចួលបុណ្យ ឧបាសក កុន (គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 0,
        "bankDepositUsd": 0,
        "withdrawItems": []
      },
      "សីហា ២០២៥": {
        "year": "2025",
        "label": "សីហា ២០២៥",
        "openingRiel": 69327339,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 365596488,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 296269149,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "24",
            "date": "31/08/2025",
            "description": "ចំណូលកសាងជាប្រាក់រៀល",
            "type": "income",
            "incomeRiel": 3220000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "25",
            "date": "31/08/2025",
            "description": "ចំណូលលក់ដើមចំប៉ី",
            "type": "income",
            "incomeRiel": 5600000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "26",
            "date": "31/08/2025",
            "description": "ចំណូលកសាងកុដិ៣ជាន់",
            "type": "income",
            "incomeRiel": 1000000,
            "incomeUsd": 100,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "27",
            "date": "31/08/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 1678000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "67",
            "date": "31/08/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2866700,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "68",
            "date": "31/08/2025",
            "description": "ចំណាយទិញក្រដាសសម្រាប់ព្រីន​(ព្រះអង្គ ផានិត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 62700,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "69",
            "date": "31/08/2025",
            "description": "ចូលបុណ្យសព ឧ.សិ ជីន គីមឡាយ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "70",
            "date": "31/08/2025",
            "description": "ចូលបុណ្យសព លោក នាង សុង​(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "71",
            "date": "31/08/2025",
            "description": "ទិញសម្ភារៈ តទឹក (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 42000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "72",
            "date": "31/08/2025",
            "description": "ទិញសម្ភារៈអនាម័យបន្ទប់ទឹក (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 16500,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "73",
            "date": "31/08/2025",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 60000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "74",
            "date": "31/08/2025",
            "description": "ទិញធុងសំរាម(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 135000,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "75",
            "date": "31/08/2025",
            "description": "សម្ភារៈភ្លើង (ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 238000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "76",
            "date": "31/08/2025",
            "description": "សម្ភារៈភ្លើង (ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 528000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "77",
            "date": "31/08/2025",
            "description": "សម្ភារៈមេក្រូ និងបាស​(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 430500,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "78",
            "date": "31/08/2025",
            "description": "ជួសជុលមេក្រូ(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 30000,
            "expenseUsd": 0
          },
          {
            "id": "m-24",
            "voucherNo": "79",
            "date": "31/08/2025",
            "description": "ជួសជុលមេក្រូ(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 20000,
            "expenseUsd": 0
          },
          {
            "id": "m-25",
            "voucherNo": "80",
            "date": "31/08/2025",
            "description": "ទិញកញ្ចក់ជ័រថ្លា(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 41000,
            "expenseUsd": 0
          },
          {
            "id": "m-26",
            "voucherNo": "81",
            "date": "31/08/2025",
            "description": "ផ្តិតរូប ៣០*៤០(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 20000,
            "expenseUsd": 0
          },
          {
            "id": "m-27",
            "voucherNo": "82",
            "date": "31/08/2025",
            "description": "បេនន័រ(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 40000,
            "expenseUsd": 0
          },
          {
            "id": "m-28",
            "voucherNo": "83",
            "date": "31/08/2025",
            "description": "ទិញពុម្ពទៀន និងក្រមួន(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 615000,
            "expenseUsd": 0
          },
          {
            "id": "m-29",
            "voucherNo": "84",
            "date": "31/08/2025",
            "description": "ទិញតោក និងសេវាដឹក(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 205000,
            "expenseUsd": 0
          },
          {
            "id": "m-30",
            "voucherNo": "85",
            "date": "31/08/2025",
            "description": "ទិញប្រដាប់ច្រូចទឹក និងប្រអប់ហូល(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 820000,
            "expenseUsd": 0
          },
          {
            "id": "m-31",
            "voucherNo": "86",
            "date": "31/08/2025",
            "description": "ស្រោមសំបុត្របុណ្យ(ព្រះអង្គសុខណូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 50000,
            "expenseUsd": 0
          },
          {
            "id": "m-32",
            "voucherNo": "87",
            "date": "31/08/2025",
            "description": "ទិញសម្ភារៈអាំភ្លី និងអាំភ្លី",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1033200,
            "expenseUsd": 0
          },
          {
            "id": "m-33",
            "voucherNo": "88",
            "date": "31/08/2025",
            "description": "ទិញម៉ាស៊ីនបោកគក់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1480000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 11498000,
        "bankDepositUsd": 100,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយទិញក្រដាសសម្រាប់ព្រីន​(ព្រះអង្គ ផានិត)",
            "amountRiel": 62700,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-10",
            "description": "ចូលបុណ្យសព ឧ.សិ ជីន គីមឡាយ(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-11",
            "description": "ចូលបុណ្យសព លោក នាង សុង​(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "ទិញសម្ភារៈ តទឹក (លោកគ្រូវ៉ាន)",
            "amountRiel": 42000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ទិញសម្ភារៈអនាម័យបន្ទប់ទឹក (លោកគ្រូវ៉ាន)",
            "amountRiel": 16500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "ទិញសម្ភារៈកាត់ស្មៅ (លោកគ្រូវ៉ាន)",
            "amountRiel": 60000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ទិញធុងសំរាម(លោកគ្រូវ៉ាន)",
            "amountRiel": 135000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "សម្ភារៈភ្លើង (ព្រះអង្គសុខណូវ)",
            "amountRiel": 238000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-17",
            "description": "សម្ភារៈភ្លើង (ព្រះអង្គសុខណូវ)",
            "amountRiel": 528000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-18",
            "description": "សម្ភារៈមេក្រូ និងបាស​(ព្រះអង្គសុខណូវ)",
            "amountRiel": 430500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-19",
            "description": "ជួសជុលមេក្រូ(ព្រះអង្គសុខណូវ)",
            "amountRiel": 30000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-20",
            "description": "ជួសជុលមេក្រូ(ព្រះអង្គសុខណូវ)",
            "amountRiel": 20000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-21",
            "description": "ទិញកញ្ចក់ជ័រថ្លា(ព្រះអង្គសុខណូវ)",
            "amountRiel": 41000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-22",
            "description": "ផ្តិតរូប ៣០*៤០(ព្រះអង្គសុខណូវ)",
            "amountRiel": 20000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-23",
            "description": "បេនន័រ(ព្រះអង្គសុខណូវ)",
            "amountRiel": 40000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-24",
            "description": "ទិញពុម្ពទៀន និងក្រមួន(ព្រះអង្គសុខណូវ)",
            "amountRiel": 615000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-25",
            "description": "ទិញតោក និងសេវាដឹក(ព្រះអង្គសុខណូវ)",
            "amountRiel": 205000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-26",
            "description": "ទិញប្រដាប់ច្រូចទឹក និងប្រអប់ហូល(ព្រះអង្គសុខណូវ)",
            "amountRiel": 820000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-27",
            "description": "ស្រោមសំបុត្របុណ្យ(ព្រះអង្គសុខណូវ)",
            "amountRiel": 50000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-28",
            "description": "ទិញសម្ភារៈអាំភ្លី និងអាំភ្លី",
            "amountRiel": 1033200,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-29",
            "description": "ទិញម៉ាស៊ីនបោកគក់",
            "amountRiel": 1480000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-30",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2866700,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": true
          }
        ]
      },
      "កញ្ញា ២០២៥": {
        "year": "2025",
        "label": "កញ្ញា ២០២៥",
        "openingRiel": 72291739,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 377494488,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 305202749,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "28",
            "date": "30/9/2025",
            "description": "ចំណូលពីប្រាក់កសាងភ្ជុំបិណ្ឌ",
            "type": "income",
            "incomeRiel": 46556900,
            "incomeUsd": 285,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "29",
            "date": "30/09/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 315000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "30",
            "date": "30/09/2025",
            "description": "ចំណូលពីព្រះសង្ឃទ្រទ្រង់ពុទ្ធិកសិក្សា",
            "type": "income",
            "incomeRiel": 4200000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "31",
            "date": "30/09/2025",
            "description": "ចំណូលពីភ្នំខ្សាច់រាប់បាត្រ",
            "type": "income",
            "incomeRiel": 26994200,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "32",
            "date": "30/09/2025",
            "description": "ចំណាយការងារមនុស្សធម៌",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 13750000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "89",
            "date": "30/09/2025",
            "description": "ចំណាយលើការងារបុណ្យដាក់បិណ្ឌ និងភ្ជុំបិណ្ឌ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2078200,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "90",
            "date": "30/09/2025",
            "description": "ចំណាយចូលបុណ្យសព លោកយាយ មួយ ជា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1000000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "91",
            "date": "30/09/2025",
            "description": "ចំណាយទិញកាមេរ៉ាលើកទី១",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3326000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "92",
            "date": "30/09/2025",
            "description": "ចំណាយទិញកាមេរ៉ាលើកទី២",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 5280000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "93",
            "date": "30/09/2025",
            "description": "ចំណាយទិញសម្ភារៈកាមេរ៉ា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 560000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "94",
            "date": "30/09/2025",
            "description": "ចំណាយទ្រទ្រង់ក្នុងពុទ្ធិកសិក្សា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 4200000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "95",
            "date": "30/09/2025",
            "description": "ចំណាយមូលនិធិសាលាគណ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1000000,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "96",
            "date": "30/09/2025",
            "description": "ចំណាយលើបុណ្យសព ទាយិកា ហ៊ាង",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "97",
            "date": "30/09/2025",
            "description": "ចំណាយលើបុណ្យសព ប្តីឧបាសិកា លី",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "98",
            "date": "30/09/2025",
            "description": "ចំណាយទិញខ្សាច់ពូនភ្នំ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 140000,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "99",
            "date": "30/09/2025",
            "description": "ចំណាយលើប៉ាដា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 240000,
            "expenseUsd": 0
          },
          {
            "id": "m-24",
            "voucherNo": "100",
            "date": "30/09/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3357300,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 78066100,
        "bankDepositUsd": 285,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 3357300,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយការងារមនុស្សធម៌",
            "amountRiel": 13750000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ចំណាយលើការងារបុណ្យដាក់បិណ្ឌ និងភ្ជុំបិណ្ឌ",
            "amountRiel": 2078200,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-12",
            "description": "ចំណាយចូលបុណ្យសព លោកយាយ មួយ ជា",
            "amountRiel": 1000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-13",
            "description": "ចំណាយទិញកាមេរ៉ាលើកទី១",
            "amountRiel": 3326000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-14",
            "description": "ចំណាយទិញកាមេរ៉ាលើកទី២",
            "amountRiel": 5280000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-15",
            "description": "ចំណាយទិញសម្ភារៈកាមេរ៉ា",
            "amountRiel": 560000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-16",
            "description": "ចំណាយទ្រទ្រង់ក្នុងពុទ្ធិកសិក្សា",
            "amountRiel": 4200000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-17",
            "description": "ចំណាយមូលនិធិសាលាគណ",
            "amountRiel": 1000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-18",
            "description": "ចំណាយលើបុណ្យសព ទាយិកា ហ៊ាង",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-19",
            "description": "ចំណាយលើបុណ្យសព ប្តីឧបាសិកា លី",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-20",
            "description": "ចំណាយទិញខ្សាច់ពូនភ្នំ",
            "amountRiel": 140000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-21",
            "description": "ចំណាយលើប៉ាដា",
            "amountRiel": 240000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "តុលា ២០២៥": {
        "year": "2025",
        "label": "តុលា ២០២៥",
        "openingRiel": 116366339,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 456700588,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 340334249,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "33",
            "date": "31/10/2025",
            "description": "ចំណូលពីប្រាក់បុណ្យកឋិន",
            "type": "income",
            "incomeRiel": 77030000,
            "incomeUsd": 1370,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "34",
            "date": "31/10/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 1030000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "101",
            "date": "31/10/2025",
            "description": "ចំណាយលើការងារបុណ្យកឋិនទាន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 17841700,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "102",
            "date": "31/10/2025",
            "description": "ទិញតោក(លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1200000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "103",
            "date": "31/10/2025",
            "description": "ទិញក្បាក់(លោកគ្រូធំ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1260000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "104",
            "date": "31/10/2025",
            "description": "ចំណាយធ្វើអាងទឹក(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 3649300,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "105",
            "date": "31/10/2025",
            "description": "សម្ភារៈម៉ាស៊ីនកាត់ស្មៅ(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 60000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "106",
            "date": "31/10/2025",
            "description": "30×30×1.2 (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 161000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "107",
            "date": "31/10/2025",
            "description": "សោសូលិច(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 13000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "108",
            "date": "31/10/2025",
            "description": "ឈ្នួលជាងផ្សារដែក ចាប់ផ្ទាំងប៉ាណូ (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 250000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "109",
            "date": "31/10/2025",
            "description": "ទិញដែក V 60 (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 194000,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "110",
            "date": "31/10/2025",
            "description": "សោសូលិច+ទឹកលាងការ៉ូ+ទឹកទា (លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 61500,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "111",
            "date": "31/10/2025",
            "description": "សោសូលិច(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 102000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "112",
            "date": "31/10/2025",
            "description": "សម្ភារៈតទឹក(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 17000,
            "expenseUsd": 0
          },
          {
            "id": "m-22",
            "voucherNo": "113",
            "date": "31/10/2025",
            "description": "ចូលបុណ្យសពលោកយាយ ហ៊ុន ញ៉(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 200000,
            "expenseUsd": 0
          },
          {
            "id": "m-23",
            "voucherNo": "114",
            "date": "31/10/2025",
            "description": "បុណ្យសពលោកយាយ ជួប ភា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-24",
            "voucherNo": "115",
            "date": "31/10/2025",
            "description": "បុណ្យសពលោក រី ស៊ីណា(លោកគ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-25",
            "voucherNo": "116",
            "date": "31/10/2025",
            "description": "សំបុត្របុណ្យកឋិន(ព្រះអង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 120000,
            "expenseUsd": 0
          },
          {
            "id": "m-26",
            "voucherNo": "117",
            "date": "31/10/2025",
            "description": "ដុយកាច់+ជួសជុលមិចសើ(ព្រះអង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 212000,
            "expenseUsd": 0
          },
          {
            "id": "m-27",
            "voucherNo": "118",
            "date": "31/10/2025",
            "description": "ដូរមិចសើ(ព្រះអង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 420000,
            "expenseUsd": 0
          },
          {
            "id": "m-28",
            "voucherNo": "119",
            "date": "31/10/2025",
            "description": "សំបុត្របុណ្យកឋិន(ព្រះអង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 150000,
            "expenseUsd": 0
          },
          {
            "id": "m-29",
            "voucherNo": "120",
            "date": "31/10/2025",
            "description": "ដុយកាច់(ព្រះអង្គកូវ)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 80000,
            "expenseUsd": 0
          },
          {
            "id": "m-30",
            "voucherNo": "121",
            "date": "31/10/2025",
            "description": "ជួសជុលរម៉ក(ម្ចាស់សុក)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 60000,
            "expenseUsd": 0
          },
          {
            "id": "m-31",
            "voucherNo": "122",
            "date": "31/10/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2493700,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 78060000,
        "bankDepositUsd": 1370,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2493700,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ចំណាយលើការងារបុណ្យកឋិនទាន",
            "amountRiel": 17841700,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ទិញតោក(លោកគ្រូធំ)",
            "amountRiel": 1200000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-12",
            "description": "ទិញក្បាក់(លោកគ្រូធំ)",
            "amountRiel": 1260000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-13",
            "description": "ចំណាយធ្វើអាងទឹក(លោកគ្រូវ៉ាន)",
            "amountRiel": 3649300,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-14",
            "description": "សម្ភារៈម៉ាស៊ីនកាត់ស្មៅ(លោកគ្រូវ៉ាន)",
            "amountRiel": 60000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "30×30×1.2 (លោកគ្រូវ៉ាន)",
            "amountRiel": 161000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "សោសូលិច(លោកគ្រូវ៉ាន)",
            "amountRiel": 13000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-17",
            "description": "ឈ្នួលជាងផ្សារដែក ចាប់ផ្ទាំងប៉ាណូ (លោកគ្រូវ៉ាន)",
            "amountRiel": 250000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-18",
            "description": "ទិញដែក V 60 (លោកគ្រូវ៉ាន)",
            "amountRiel": 194000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-19",
            "description": "សោសូលិច+ទឹកលាងការ៉ូ+ទឹកទា (លោកគ្រូវ៉ាន)",
            "amountRiel": 61500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-20",
            "description": "សោសូលិច(លោកគ្រូវ៉ាន)",
            "amountRiel": 102000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-21",
            "description": "សម្ភារៈតទឹក(លោកគ្រូវ៉ាន)",
            "amountRiel": 17000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-22",
            "description": "ចូលបុណ្យសពលោកយាយ ហ៊ុន ញ៉(លោកគ្រូវ៉ាន)",
            "amountRiel": 200000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-23",
            "description": "បុណ្យសពលោកយាយ ជួប ភា(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-24",
            "description": "បុណ្យសពលោក រី ស៊ីណា(លោកគ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-25",
            "description": "សំបុត្របុណ្យកឋិន(ព្រះអង្គកូវ)",
            "amountRiel": 120000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-26",
            "description": "ដុយកាច់+ជួសជុលមិចសើ(ព្រះអង្គកូវ)",
            "amountRiel": 212000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-27",
            "description": "ដូរមិចសើ(ព្រះអង្គកូវ)",
            "amountRiel": 420000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-28",
            "description": "សំបុត្របុណ្យកឋិន(ព្រះអង្គកូវ)",
            "amountRiel": 150000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-29",
            "description": "ដុយកាច់(ព្រះអង្គកូវ)",
            "amountRiel": 80000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-30",
            "description": "ជួសជុលរម៉ក(ម្ចាស់សុក)",
            "amountRiel": 60000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          }
        ]
      },
      "វិច្ឆិកា ២០២៥": {
        "year": "2025",
        "label": "វិច្ឆិកា ២០២៥",
        "openingRiel": 171161139,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 540240588,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 369079449,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "35",
            "date": "30/11/2025",
            "description": "ចំណូលកសាង",
            "type": "income",
            "incomeRiel": 500000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "36",
            "date": "30/11/2025",
            "description": "ចំណូលបម្រុង",
            "type": "income",
            "incomeRiel": 2884000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "37",
            "date": "30/11/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 340000,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "123",
            "date": "30/11/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2976900,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "124",
            "date": "30/11/2025",
            "description": "ទិញម៉ាស៊ីនបូមធូលី",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 620000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "125",
            "date": "30/11/2025",
            "description": "ទិញសម្ភារៈតទឹក(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 102500,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "126",
            "date": "30/11/2025",
            "description": "ផ្សាគន្លឹះទ្វារ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "127",
            "date": "30/11/2025",
            "description": "ជួសជុលម៉ាស៊ីនកាត់ស្មៅ(តាថុន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 117000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "128",
            "date": "30/11/2025",
            "description": "អំពូលភ្លើង(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 132000,
            "expenseUsd": 0
          },
          {
            "id": "m-17",
            "voucherNo": "129",
            "date": "30/11/2025",
            "description": "ទឹកលាងបង្គន់(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 28000,
            "expenseUsd": 0
          },
          {
            "id": "m-18",
            "voucherNo": "130",
            "date": "30/11/2025",
            "description": "សម្ភារៈតទឹក(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 21500,
            "expenseUsd": 0
          },
          {
            "id": "m-19",
            "voucherNo": "131",
            "date": "30/11/2025",
            "description": "ចូលបុណ្យសពតា ទូច ផេន(គ្រូវ៉ាន)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 100000,
            "expenseUsd": 0
          },
          {
            "id": "m-20",
            "voucherNo": "132",
            "date": "30/11/2025",
            "description": "ជួសជុល LED(វត្ត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2884000,
            "expenseUsd": 0
          },
          {
            "id": "m-21",
            "voucherNo": "133",
            "date": "30/11/2025",
            "description": "ជួសជុលកាមេរ៉ា(វត្ត)",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 180000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 3724000,
        "bankDepositUsd": 0,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2976900,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ទិញម៉ាស៊ីនបូមធូលី",
            "amountRiel": 620000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ទិញសម្ភារៈតទឹក(តាថុន)",
            "amountRiel": 102500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-12",
            "description": "ផ្សាគន្លឹះទ្វារ(តាថុន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-13",
            "description": "ជួសជុលម៉ាស៊ីនកាត់ស្មៅ(តាថុន)",
            "amountRiel": 117000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-14",
            "description": "អំពូលភ្លើង(គ្រូវ៉ាន)",
            "amountRiel": 132000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-15",
            "description": "ទឹកលាងបង្គន់(គ្រូវ៉ាន)",
            "amountRiel": 28000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-16",
            "description": "សម្ភារៈតទឹក(គ្រូវ៉ាន)",
            "amountRiel": 21500,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-17",
            "description": "ចូលបុណ្យសពតា ទូច ផេន(គ្រូវ៉ាន)",
            "amountRiel": 100000,
            "amountUsd": 0,
            "note": "",
            "alreadyPaid": false
          },
          {
            "id": "eom-18",
            "description": "ជួសជុល LED(វត្ត)",
            "amountRiel": 2884000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-19",
            "description": "ជួសជុលកាមេរ៉ា(វត្ត)",
            "amountRiel": 180000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          }
        ]
      },
      "ធ្នូ ២០២៥": {
        "year": "2025",
        "label": "ធ្នូ ២០២៥",
        "openingRiel": 167623239,
        "openingUsd": 0,
        "prevCumulativeIncomeRiel": 543964588,
        "prevCumulativeIncomeUsd": 0,
        "prevCumulativeExpenseRiel": 376341349,
        "prevCumulativeExpenseUsd": 0,
        "entries": [
          {
            "id": "m-8",
            "voucherNo": "38",
            "date": "30/11/2025",
            "description": "ចំណូលកសាង",
            "type": "income",
            "incomeRiel": 0,
            "incomeUsd": 200,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-9",
            "voucherNo": "39",
            "date": "30/11/2025",
            "description": "ចំណូលបម្រុង",
            "type": "income",
            "incomeRiel": 10550860,
            "incomeUsd": 0,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-10",
            "voucherNo": "40",
            "date": "31/12/2025",
            "description": "ចំណូលទឹកភ្លើង",
            "type": "income",
            "incomeRiel": 241500,
            "incomeUsd": 100,
            "expenseRiel": 0,
            "expenseUsd": 0
          },
          {
            "id": "m-11",
            "voucherNo": "134",
            "date": "31/12/2025",
            "description": "ជូនលោកគ្រូវណ្ណា",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 4000000,
            "expenseUsd": 0
          },
          {
            "id": "m-12",
            "voucherNo": "135",
            "date": "31/12/2025",
            "description": "ជូនលោកគ្រូសាន",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 1000000,
            "expenseUsd": 0
          },
          {
            "id": "m-13",
            "voucherNo": "136",
            "date": "31/12/2025",
            "description": "ចូលបច្ច័យកងទ័ពតាមរយៈរដ្ឋបាលខេត្ត",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 4000000,
            "expenseUsd": 0
          },
          {
            "id": "m-14",
            "voucherNo": "137",
            "date": "31/12/2025",
            "description": "ម៉ាស៊ីនសង្កត់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 652860,
            "expenseUsd": 0
          },
          {
            "id": "m-15",
            "voucherNo": "138",
            "date": "31/12/2025",
            "description": "កាវស្មាច់",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 898000,
            "expenseUsd": 0
          },
          {
            "id": "m-16",
            "voucherNo": "139",
            "date": "31/12/2025",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "type": "expense",
            "incomeRiel": 0,
            "incomeUsd": 0,
            "expenseRiel": 2855000,
            "expenseUsd": 0
          }
        ],
        "bankDepositRiel": 10792360,
        "bankDepositUsd": 300,
        "withdrawItems": [
          {
            "id": "eom-9",
            "description": "ចំណាយបង់ភ្លើងប្រចាំខែ",
            "amountRiel": 2976900,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-10",
            "description": "ជូនលោកគ្រូវណ្ណា",
            "amountRiel": 4000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-11",
            "description": "ជូនលោកគ្រូសាន",
            "amountRiel": 1000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-12",
            "description": "ចូលបច្ច័យកងទ័ពតាមរយៈរដ្ឋបាលខេត្ត",
            "amountRiel": 4000000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-13",
            "description": "ម៉ាស៊ីនសង្កត់",
            "amountRiel": 652860,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          },
          {
            "id": "eom-14",
            "description": "កាវស្មាច់",
            "amountRiel": 898000,
            "amountUsd": 0,
            "note": "(បានទូទាត់)",
            "alreadyPaid": true
          }
        ]
      }
    },
    "annual2025": [
      {
        "month": "ខែមករា",
        "date": "31/01/2025",
        "incomeRiel": 1405000,
        "incomeUsd": 2005,
        "expenseRiel": 3852400,
        "expenseUsd": 0,
        "balanceRiel": 45809025,
        "balanceUsd": 3423.58
      },
      {
        "month": "ខែកុម្ភៈ",
        "date": "28/02/2025",
        "incomeRiel": 570000,
        "incomeUsd": 0,
        "expenseRiel": 2893500,
        "expenseUsd": 0,
        "balanceRiel": 43485525,
        "balanceUsd": 3423.58
      },
      {
        "month": "ខែមីនា",
        "date": "31/03/2025",
        "incomeRiel": 1643700,
        "incomeUsd": 0,
        "expenseRiel": 5434700,
        "expenseUsd": 0,
        "balanceRiel": 39694525,
        "balanceUsd": 3423.58
      },
      {
        "month": "ដើមខែមេសា",
        "date": "20/04/2025",
        "incomeRiel": 15701000,
        "incomeUsd": 1260,
        "expenseRiel": 1068200,
        "expenseUsd": 0,
        "balanceRiel": 54327325,
        "balanceUsd": 4683.58
      },
      {
        "month": "ដំណាច់ខែមេសា",
        "date": "30/04/2025",
        "incomeRiel": 1329000,
        "incomeUsd": 300,
        "expenseRiel": 6200700,
        "expenseUsd": 0,
        "balanceRiel": 49455625,
        "balanceUsd": 4983.58
      },
      {
        "month": "ខែឧសភា",
        "date": "31/05/2025",
        "incomeRiel": 2200000,
        "incomeUsd": 700,
        "expenseRiel": 3422700,
        "expenseUsd": 0,
        "balanceRiel": 48232925,
        "balanceUsd": 5683.58
      },
      {
        "month": "ខែមិថុនា",
        "date": "30/06/2025",
        "incomeRiel": 1420000,
        "incomeUsd": 0,
        "expenseRiel": 4323300,
        "expenseUsd": 0,
        "balanceRiel": 45329625,
        "balanceUsd": 5683.58
      },
      {
        "month": "ខែកក្កដា",
        "date": "31/07/2025",
        "incomeRiel": 4147500,
        "incomeUsd": 100,
        "expenseRiel": 3092100,
        "expenseUsd": 0,
        "balanceRiel": 46385025,
        "balanceUsd": 5783.58
      },
      {
        "month": "ខែសីហា",
        "date": "31/08/2025",
        "incomeRiel": 11498000,
        "incomeUsd": 100,
        "expenseRiel": 8933600,
        "expenseUsd": 0,
        "balanceRiel": 48949425,
        "balanceUsd": 5883.58
      },
      {
        "month": "ខែកញ្ញា",
        "date": "30/09/2025",
        "incomeRiel": 78066100,
        "incomeUsd": 285,
        "expenseRiel": 35131500,
        "expenseUsd": 0,
        "balanceRiel": 91884025,
        "balanceUsd": 6168.58
      },
      {
        "month": "ខែតុលា",
        "date": "31/10/2025",
        "incomeRiel": 78060000,
        "incomeUsd": 1370,
        "expenseRiel": 28745200,
        "expenseUsd": 0,
        "balanceRiel": 141198825,
        "balanceUsd": 7538.58
      },
      {
        "month": "ខែវិច្ឆិកា",
        "date": "30/11/2025",
        "incomeRiel": 3724000,
        "incomeUsd": 0,
        "expenseRiel": 7261900,
        "expenseUsd": 0,
        "balanceRiel": 137660925,
        "balanceUsd": 7538.58
      },
      {
        "month": "ខែធ្នូ",
        "date": "31/12/2025",
        "incomeRiel": 10792360,
        "incomeUsd": 300,
        "expenseRiel": 13405860,
        "expenseUsd": 0,
        "balanceRiel": 135047425,
        "balanceUsd": 7838.58
      }
    ],
    "annual2026": [
      {
        "month": "ខែមករា",
        "date": "31/01/2026",
        "incomeRiel": 1493500,
        "incomeUsd": 300,
        "expenseRiel": 4492600,
        "expenseUsd": 7000,
        "balanceRiel": 132048325,
        "balanceUsd": 1138.58
      },
      {
        "month": "ខែកុម្ភៈ",
        "date": "28/02/2026",
        "incomeRiel": 916500,
        "incomeUsd": 200,
        "expenseRiel": 2994300,
        "expenseUsd": 0,
        "balanceRiel": 129970525,
        "balanceUsd": 1338.58
      },
      {
        "month": "ខែមីនា",
        "date": "31/03/2026",
        "incomeRiel": 570000,
        "incomeUsd": 0,
        "expenseRiel": 1851300,
        "expenseUsd": 0,
        "balanceRiel": 128689225,
        "balanceUsd": 1338.58
      },
      {
        "month": "ខែមេសា",
        "date": "30/04/2026",
        "incomeRiel": 19323400,
        "incomeUsd": 1641,
        "expenseRiel": 4500300,
        "expenseUsd": 0,
        "balanceRiel": 143512325,
        "balanceUsd": 2979.58
      },
      {
        "month": "ខែឧសភា",
        "date": "31/05/2026",
        "incomeRiel": 2552500,
        "incomeUsd": 0,
        "expenseRiel": 3827200,
        "expenseUsd": 0,
        "balanceRiel": 142237625,
        "balanceUsd": 2979.58
      },
      {
        "month": "ខែមិថុនា",
        "date": "30/06/2026",
        "incomeRiel": 2054500,
        "incomeUsd": 0,
        "expenseRiel": 5574500,
        "expenseUsd": 0,
        "balanceRiel": 138717625,
        "balanceUsd": 2979.58
      },
      {
        "month": "ខែកក្កដា",
        "date": "31/07/2026",
        "incomeRiel": 1525000,
        "incomeUsd": 1085,
        "expenseRiel": 4058200,
        "expenseUsd": 1385,
        "balanceRiel": 136184425,
        "balanceUsd": 2679.58
      },
      {
        "month": "ខែសីហា",
        "date": "31/08/2026",
        "incomeRiel": 2904000,
        "incomeUsd": 0,
        "expenseRiel": 17531600,
        "expenseUsd": 0,
        "balanceRiel": 121556825,
        "balanceUsd": 2679.58
      },
      {
        "month": "ខែកញ្ញា",
        "date": "30/09/2026",
        "incomeRiel": 2146500,
        "incomeUsd": 0,
        "expenseRiel": 3915000,
        "expenseUsd": 0,
        "balanceRiel": 119788325,
        "balanceUsd": 2679.58
      },
      {
        "month": "ខែតុលា",
        "date": "31/10/2026",
        "incomeRiel": 63402500,
        "incomeUsd": 10145,
        "expenseRiel": 9233400,
        "expenseUsd": 6000,
        "balanceRiel": 173957425,
        "balanceUsd": 6824.58
      }
    ]
  },
  "budgetRequest": {
    "docTitle": "លិខិតស្នើសុំថវិកា",
    "pagodaHeader": "គណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ)\nក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
    "requesterName": "ជួន សាវ៉ាន",
    "requesterRole": "ប្រធានគណៈកម្មការសាងសង់សាលានិច្ចភត្តវត្តខេមវ័ន (បឹងស្នាយ)",
    "recipientLine": "==ព្រះគ្រូចៅអធិការជាទីគោរពសក្ការៈ==",
    "viaLine": "ប្រធានគណៈកម្មការវត្ត",
    "amountNumbers": "២,៨៥៥,០០០ ៛",
    "amountWords": "ពីរលាន ប្រាំបីរយហាសិបប្រាំពាន់រៀលគត់",
    "reasonText": "ដើម្បីចំណាយបង់ភ្លើង និងទូទាត់ចំណាយប្រចាំខែ",
    "closingText": "អាស្រ័យដូចកម្មវត្ថុខាងលើ និងមូលហេតុនេះ សូមព្រះគ្រូចៅអធិការ មេត្តាសម្រេច និងអនុញ្ញាតដោយក្តីអនុគ្រោះ ។",
    "lunarDate": "ថ្ងៃពុធ ១២កើត ខែបុស្ស ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩",
    "solarDate": "ត្រូវនឹងថ្ងៃទី ៣១ ខែធ្នូ ឆ្នាំ២០២៥",
    "reporterName": "ភិក្ខុ យូ ផានិត",
    "chairmanName": "ជួន សាវ៉ាន",
    "abbotTitle": "ព្រះគ្រូចៅអធិការវត្ត",
    "items": [
      {
        "id": "br-dec-1",
        "itemName": "ចំណាយបង់ភ្លើងប្រចាំខែធ្នូ ២០២៥",
        "qty": "១ ខែ",
        "totalRiel": 2855000,
        "totalUsd": 0,
        "note": "តាមវិក្កយបត្រអគ្គិសនី"
      }
    ]
  },
  "adminLetters": {
    "transfer_authority": {
      "docTitle": "លិខិតផ្ទេរសិទ្ធិ",
      "grantorName": "ព្រុំ គាន",
      "grantorGender": "ប្រុស",
      "grantorAge": "៨៣",
      "grantorAddress": "ភូមិបឹងបាសាក់ សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "recipientTitle": "ព្រះតេជគុណព្រះគ្រូចៅអធិការវត្តខេមវ័ន បឹងស្នាយ",
      "viaLine1": "លោកប្រធានគណៈកម្មការវត្ត",
      "viaLine2": "លោកប្រធានអាចារ្យវត្ត",
      "stupaLength": "៤.៥ម៉ែត្រ",
      "stupaWidth": "៣.៥ម៉ែត្រ",
      "stupaBody": "២ម៉ែត្រ៤ជ្រុង",
      "granteeName": "ឡុង ថុន",
      "granteeGender": "ប្រុស",
      "granteeAge": "៦២",
      "granteeRelation": "កូន",
      "granteeAddress": "ភូមិបឹងបាសាក់ សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "subjectParagraph": "សំណើសុំផ្ទេរចេតិយមួយកន្លែងដែលមានបណ្តោយប្រវែង **៤.៥ម៉ែត្រ** និងទទឹង **៣.៥ម៉ែត្រ** និងតួចេតិយ **២ម៉ែត្រ៤ជ្រុង** ឲ្យទៅឈ្មោះ **ឡុង ថុន** ភេទប្រុស អាយុ ៦២ឆ្នាំ ត្រូវជាកូន មានទីលំនៅភូមិបឹងបាសាក់ សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម។",
      "closingParagraph": "អាស្រ័យដូចបានប្រគេនទូលថ្វាយ និងជម្រាបជូនខាងលើ សូមព្រះអង្គ និងលោកតា អនុញ្ញាតឲ្យខ្ញុំបាទដោយក្តីអនុគ្រោះ។",
      "dateLine": "ធ្វើនៅថ្ងៃ......................ខែ..................ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩ ត្រូវនឹងថ្ងៃទី.........ខែ..........គ.ស. ២០២៦",
      "witness1Title": "សាក្សី ប្រធានគណៈកម្មការវត្ត",
      "witness2Title": "សាក្សី ប្រធានអាចារ្យវត្ត"
    },
    "general_request": {
      "docTitle": "លិខិតស្នើសុំ",
      "docNo": "លេខ ....................... វ.ខ.វ",
      "headerOrg1": "មន្ទីរធម្មការខេត្តកំពង់ចាម",
      "headerOrg2": "ការិយាល័យធម្មការ និងសាសនាខេត្តកំពង់ចាម",
      "headerOrg3": "វត្តខេមវ័ន (បឹងស្នាយ)",
      "requesterName": "ឈិត ដានី",
      "requesterGender": "ស្រី",
      "village": "ទី១",
      "commune": "វាលវង់",
      "district": "កំពង់ចាម",
      "province": "កំពង់ចាម",
      "recipientLine": "==ព្រះគ្រូចៅអធិការវត្តខេមវ័ន (បឹងស្នាយ) ជាទីគោរពសក្ការៈ==",
      "buildType": "ចេតិយ",
      "landWidth": "៣.៥ ម៉ែត្រ",
      "landLength": "៤.៥ ម៉ែត្រ",
      "donationAmount": "តាមសទ្ធាជ្រះថ្លា / កំណត់ក្នុងគោលការណ៍វត្ត",
      "subjectText": "សំណើសុំជួលដីសម្រាប់សាងសង់ **ចេតិយ** ដែលមានទទឹងប្រវែង **៣.៥ ម៉ែត្រ** និងបណ្តោយប្រវែង **៤.៥ ម៉ែត្រ** ក្នុងបរិវេណវត្តនេះ។",
      "bodyParagraph1": "អាស្រ័យដូចបានប្រគេនខាងលើ សូមព្រះគ្រូចៅអធិការមេត្តាអនុញ្ញាតឲ្យខ្ញុំព្រះករុណាបានសាងសង់ ដោយក្តីអនុគ្រោះ។ ខ្ញុំព្រះករុណា សូមចូលរួមប្រគេននូវបច្ច័យ សម្រាប់កសាងវត្ត និងសន្យាថា គោរពគោលការណ៍សាងសង់ទៅតាមទំហំដីខាងលើ ដែលខ្ញុំព្រះករុណាបានស្នើសុំ។",
      "bodyParagraph2": "សូមប្រគេនពរព្រះអង្គ សមប្រកបនឹងពុទ្ធពរ ៤ ប្រការគឺ អាយុ វណ្ណៈ សុខៈ និង ពលៈ កុំបីឃ្លៀងឃ្លាតឡើយ។",
      "lunarDate": "ថ្ងៃ.............................ខែ...............ឆ្នាំ......................ព.ស. ២៥៦៩",
      "solarDate": "វត្តខេមវ័ន, ថ្ងៃទី.................ខែ................គ.ស. ២០២៦"
    },
    "monk_disrobe": {
      "docTitle": "លិខិតលាចាកសិក្ខាបទ",
      "pagodaHeader": "វត្តខេមវ័ន បឹងស្នាយ\nសង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "monkName": "ភិក្ខុ ប៉ោ រិន",
      "nationality": "ខ្មែរ",
      "ethnicity": "ខ្មែរ",
      "birthDate": "ថ្ងៃទី០២ ខែមីនា ឆ្នាំ១៩៩៤",
      "birthPlace": "ភូមិបត់គគីរ សង្កាត់អូរឧកញ៉ាហេង ខណ្ឌព្រៃនប់ ក្រុងព្រះសីហនុ",
      "currentAddress": "វត្តខេមវ័ន បឹងស្នាយ សង្កាត់សំបួរមាស ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "subjectText": "សុំលាចាកសិក្ខាបទ",
      "closingParagraph": "អាស្រ័យដូចបានជម្រាបខាងលើ សូមព្រះគ្រូចៅអធិការវត្តខេមវ័ន បឹងស្នាយ អនុញ្ញាតដោយក្ដីអនុគ្រោះ។",
      "dateLine": "វត្តខេមវ័ន បឹងស្នាយ, ថ្ងៃទី………ខែ………ឆ្នាំ ២០២៥",
      "abbotTitle": "ព្រះគ្រូចៅអធិការវត្តខេមវ័ន បឹងស្នាយ",
      "villageChiefTitle": "មេភូមិបឹងបាសាក់"
    }
  },
  "ceremonies": {
    "pchum_ben": {
      "name": "ពិធីបុណ្យកាន់បិណ្ឌ និងភ្ជុំបិណ្ឌ វត្តខេមវ័ន (បឹងស្នាយ)",
      "shortTitle": "ភ្ជុំបិណ្ឌ",
      "docMode": "bela_summary",
      "activeShiftKey": "បិណ្ឌទី ១",
      "dateRange": "ចាប់ពីថ្ងៃទី០៨ ដល់ថ្ងៃទី២២ ខែកញ្ញា ឆ្នាំ២០២៥ / ២០២៦",
      "venue": "វត្តខេមវ័ន (បឹងស្នាយ) ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "organizerLeader": "ព្រះគ្រូចៅអធិការ និងគណៈកម្មការអាចារ្យវត្តខេមវ័ន បឹងស្នាយ",
      "shiftsData": {
        "បិណ្ឌទី ១": {
          "label": "បិណ្ឌទី ១",
          "subtitle": "បិណ្ឌទី១ ថ្ងៃទី ៨ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌទី១-8",
              "name": "ម្ចាស់វេនបិណ្ឌទី១",
              "amountRiel": 200000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-9",
              "name": "យ៉ុងសុខវី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-10",
              "name": "ឡុង សុផា",
              "amountRiel": 13000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-11",
              "name": "អឿន សុធន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-12",
              "name": "យីម ស្រីតូច",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-13",
              "name": "ឡាង ចន្ធូ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-14",
              "name": "ហ៊ាន ស៊ាងហ័ង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-15",
              "name": "ហ៊ាង ស្រ៊ីម តាហម",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-16",
              "name": "ជា គីមហេន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-17",
              "name": "យាយយឿង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-18",
              "name": "ជាង ស៊ា",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-19",
              "name": "ណារ៉ុង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-20",
              "name": "សេង សោភ័ណ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-21",
              "name": "ញ៉ឹក​សុភី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-22",
              "name": "សេង​ សុផារុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-23",
              "name": "ឡន ចាន់សុគន្ធាវី ព្រមទាំងកូនចៅ",
              "amountRiel": 720000,
              "amountUsd": 0,
              "note": "(ពិតាន ៣ម)"
            },
            {
              "id": "បិណ្ឌទី១-24",
              "name": "ឧ.ស សាន សន ឧ.សិ ស៊ាន ក្រឹម កូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌទី១-25",
              "name": "សន គីណេ ហេង សៀងហៃ",
              "amountRiel": 25000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-26",
              "name": "ម៉ុន សារ៉េត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-27",
              "name": "លោកស្រី អ៊ិត ឆេង និងស្វាមី",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-28",
              "name": "លោកស្រី អ៊ិត ឆែ​ និងស្វាមី កូនចៅ",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-29",
              "name": "ឧ.ស ឆឹម អេង កូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-30",
              "name": "វិសាល + វល័ក្ខ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-31",
              "name": "ទូច សុខជា និងស្វាមី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-32",
              "name": "ខៀវ រ៉ុង និងទឹម យ៉ុង",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-33",
              "name": "គឹម ស្រ៊ាង និងងន់ ​ស្រីវួច",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-34",
              "name": "ឡៅ ម៉េងនី និង ជីវ មួយ",
              "amountRiel": 200000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-35",
              "name": "តាពោន យាយណុច",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-36",
              "name": "ប៊ិន ពិសិដ្ឋ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-37",
              "name": "លោកសឿង ប៊ុនណេ ឃុន ម៉ាលីស",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-38",
              "name": "ស្រ៊ុន សុខធារី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-39",
              "name": "ជា សុខចំរើន និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-40",
              "name": "ឡុង សុភាព",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-41",
              "name": "គុយ​សុខលី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-42",
              "name": "ជួង ចិន្តា ព្រមទាំងបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-43",
              "name": "ចៅ សោភ័ណ និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-44",
              "name": "អ៊ាម សុខហ៊ួ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-45",
              "name": "តាអន យាយកាក់",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌទី១-46",
              "name": "តាធួន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-47",
              "name": "ណោ សុជាតា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-48",
              "name": "ចាយ​ ឆវី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-49",
              "name": "អ៊ុក ផល្លីកា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-50",
              "name": "ជឹង ផល្លា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-51",
              "name": "ស្រី សេដ្ឋា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-52",
              "name": "ទុយ វិសុទ្ធី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-53",
              "name": "ហ៊ាង សុភាព",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-54",
              "name": "ភោក សាវ៉ន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-55",
              "name": "ច្រឹង សុខា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-56",
              "name": "អ៊ុំ សាឡឹក",
              "amountRiel": 0,
              "amountUsd": 10,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-57",
              "name": "ឧ.ស​ទិន វ៉ាយ៉ុន ឧ.សិ ពាន មុំ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-58",
              "name": "ស៊ុន ស្រីល័ក្ខ និងស្វាមី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-59",
              "name": "រ៉េត ផល្លា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-60",
              "name": "ម៉ៅ វិន ស្រីអូន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-61",
              "name": "ពិសិដ្ឋ ពុទ្ធិស័ក្តិ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-62",
              "name": "ឧ.សិ​សាយ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-63",
              "name": "ហាក់ ស្រីតូច ឡេង សុផល",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-64",
              "name": "លោក រុន សុផល ឆុំ ស៊ីណាត កូនចៅ",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌទី១-65",
              "name": "គាង វៃយីន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-66",
              "name": "អ្នកម្តាយ តេង កុលធីតា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-67",
              "name": "ទិត វិចិត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-68",
              "name": "ប្រាក់ សាខន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-69",
              "name": "ឧ.សិ អ៊ុត សាខន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-70",
              "name": "ហោ ពុទ្ធា និងហួង​សុភ័ក្ត្រ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-71",
              "name": "ឆូយ ពៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-72",
              "name": "លោកស្រី លូ ស៊ីលីម",
              "amountRiel": 0,
              "amountUsd": 100,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី១-73",
              "name": "វ៉ា ស្រីមុំ",
              "amountRiel": 25000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ២": {
          "label": "បិណ្ឌទី ២",
          "subtitle": "បិណ្ឌទី២ ថ្ងៃទី ២៨ខែកញ្ញា ឆ្នាំ២០២៦",
          "donors": [
            {
              "id": "បិណ្ឌ២-8",
              "name": "ក្រុមវេនបិណ្ឌទី២",
              "amountRiel": 2100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-9",
              "name": "ហ៊ុន ផាន់ថា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-10",
              "name": "ក្រុមគ្រួសារលោកយាយ ឡុង ម៉ុង",
              "amountRiel": 270000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-11",
              "name": "អូន នាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-12",
              "name": "ហ៊ាង ចិន្តា - ហេង វណ្ណដា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-13",
              "name": "ឧ.សិ សុខ អេង +ឧ.ស ហេង កេត+កូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-14",
              "name": "គីម ស្រេត + គីម ណារី+ឆន រ៉ានី",
              "amountRiel": 6000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-15",
              "name": "ឡាក ហេន និង អ៊ឹងធា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-16",
              "name": "ឧ.ស​ ងិន សំអន និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-17",
              "name": "យាយ អឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-18",
              "name": "យាយ លុយ និងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-19",
              "name": "តា ការ៉េម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-20",
              "name": "យាយ ស្រ៊ាង",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-21",
              "name": "ម៉ី ប៉ិច",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-22",
              "name": "យាយ ស្រ៊ន់",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-23",
              "name": "យាយ សៀងឡាយ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-24",
              "name": "អុក ខាំឌី និងងួន លាងគ្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-25",
              "name": "យាយ ប៉ុក បងប្អូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-26",
              "name": "ឧ.សិ ហុង គីមយ៉េក",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-27",
              "name": "ឧ.ស ម៉ុង ឆេង ឧ.សិ ជឹង ម៉ាឡា និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌ២-28",
              "name": "ឧ.ស យី សុខ ចាន់ទ្រី កូនចៅ",
              "amountRiel": 110000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-29",
              "name": "ឧ.ស ស៊ិន នី ចាន់ថា កូនចៅ",
              "amountRiel": 60000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-30",
              "name": "ឧ.ស កួត សាយ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-31",
              "name": "គរ ហ៊ី ស្រី ស៊ីវហ៊ាង ព្រមទាំងបុត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-32",
              "name": "យាប ងួន ព្រមទាំងកូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-33",
              "name": "ផល ចន្ទី រិទ្ធី និងណេត",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-34",
              "name": "ផល ចន្ទវិរៈ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-35",
              "name": "ផល ចន្ទមុន្នីនាថ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ២-36",
              "name": "ឧ.ស ស៊ាន ស៊ាងហង",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៣": {
          "label": "បិណ្ឌទី ៣",
          "subtitle": "បិណ្ឌទី០៣ ថ្ងៃទី ២៩ខែកញ្ញា ឆ្នាំ២០២៦",
          "donors": [
            {
              "id": "បិណ្ឌ៣-8",
              "name": "ឧ.សិ ពៅនាង",
              "amountRiel": 400000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-9",
              "name": "ក្រុមវេនបិណ្ឌទី៣",
              "amountRiel": 1100000,
              "amountUsd": 100,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-10",
              "name": "កុក សុខ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-11",
              "name": "យាយ ផល្លា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-12",
              "name": "វែន រឿន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-13",
              "name": "ឧបាសិកា លូង ស៊ាងហោ ព្រមទាំងកូនចៅ",
              "amountRiel": 130000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-14",
              "name": "ឧបាសិកា ហេង កេត និង ឧបាសិកា សុខ អេង ព្រមទាំងកូនចៅ",
              "amountRiel": 0,
              "amountUsd": 300,
              "note": "(ពិតាន 5ម)"
            },
            {
              "id": "បិណ្ឌ៣-15",
              "name": "ក្រុមលោកតាលោកយាយខាងស្រែកក់ តំបែរ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-16",
              "name": "សេង ឌីណា ព្រមទាំងកូនចៅ",
              "amountRiel": 65000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-17",
              "name": "ហុក គិមធួន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-18",
              "name": "វិន ពេក ហ៊ីម សុផានិត ព្រមទាំងបុត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-19",
              "name": "លោកដា រ៉ាវី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៣-20",
              "name": "ឈន ម៉ាឡាប",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៤": {
          "label": "បិណ្ឌទី ៤",
          "subtitle": "បិណ្ឌទី៤ ថ្ងៃទី ២១ខែកញ្ញា ឆ្នាំ២០២៤",
          "donors": [
            {
              "id": "បិណ្ឌ៤-8",
              "name": "ម្ចាស់ក្រុមវេនទី០៤",
              "amountRiel": 0,
              "amountUsd": 3840,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-9",
              "name": "ឧ.សិ ហុង ណារីន និងកូនចៅ",
              "amountRiel": 0,
              "amountUsd": 960,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-10",
              "name": "វណ្ណី ណារុំ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-11",
              "name": "ងិន ណាំង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-12",
              "name": "ឧ.សិ នុន សារីម",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-13",
              "name": "ឧ.សិ វឿន ស្រ៊ុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-14",
              "name": "ឧ.ស តន់ លួន ឧ.សិ ណាំ សាខន ព្រមទាំងបុត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-15",
              "name": "ពូធី និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-16",
              "name": "ឌួង សុខរ៉ា អ៊ឹង ខេង",
              "amountRiel": 3000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-17",
              "name": "ហៃ សុខុម និងកូន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-18",
              "name": "រ៉េត ណារ៉ុង និងស្វាមី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-19",
              "name": "លោកយាយ ថាន់​សារុំ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-20",
              "name": "ស្រេង សុខយីន និងកូន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-21",
              "name": "យាយ បូ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-22",
              "name": "តាលី ចាន់ណា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-23",
              "name": "កៅ ប៉េងរុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-24",
              "name": "អំ យាន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៤-25",
              "name": "ជិន ប៊ុនថុល+នង ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៥": {
          "label": "បិណ្ឌទី ៥",
          "subtitle": "បិណ្ឌទី០៥ ថ្ងៃទី ១២ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ៥-8",
              "name": "ក្រុមវេនបិណ្ឌទី០៥",
              "amountRiel": 650000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-9",
              "name": "ជិន ប៊ុនថុល និងលោកស្រី នង ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-10",
              "name": "លោកសុផលនិងភរិយា",
              "amountRiel": 0,
              "amountUsd": 5,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-11",
              "name": "ឧបាសិកា សុខហ៊ាន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-12",
              "name": "លោកសឆេង គឹមអាន និងលោកស្រី ឃុននចាន់ថន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-13",
              "name": "លោកព្រំសុជាតិ និងឡុងមួយគា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-14",
              "name": "លោកខៀវ ឈុនលី មុនី",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-15",
              "name": "លោកសុផលនិងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-16",
              "name": "លោកភោគ សាវុធ និងភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-17",
              "name": "លោកងួន សុខ និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-18",
              "name": "ឧ.សិ ឡែន សុខន ព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-19",
              "name": "ចែមៃ នៅផ្សារកំពង់ចាម",
              "amountRiel": 60000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៥-20",
              "name": "អ្នកស្រី យិម យឿន ព្រមទាំងកូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៦": {
          "label": "បិណ្ឌទី ៦",
          "subtitle": "បិណ្ឌទី០៦ ថ្ងៃទី ១៣ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ៦-8",
              "name": "ក្រុមវេនបិណ្ឌទី០៦",
              "amountRiel": 2000000,
              "amountUsd": 600,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-9",
              "name": "ភី លីមសែ",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-10",
              "name": "ឈុន ស្រីពៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-11",
              "name": "ចាន់",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-12",
              "name": "ឡេង វណ្ណៈ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-13",
              "name": "អេន សៀម",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-14",
              "name": "រិន ចាន់ធី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-15",
              "name": "អ៊ាង ឡាវ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-16",
              "name": "សាត លីម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-17",
              "name": "ឃីន ឡៃ",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-18",
              "name": "យុន គីមស្រេង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-19",
              "name": "ហ៊ាវ ថាន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-20",
              "name": "សួង ពៅ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-21",
              "name": "អ៊ឹម ស្រ៊ាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-22",
              "name": "គ្រី ផល្លី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-23",
              "name": "លឹម ពៅ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-24",
              "name": "លោកតា ទៀល ថុង និងកូនចៅ",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-25",
              "name": "កាំង សុខពាំង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-26",
              "name": "ប៊ន សុខលី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-27",
              "name": "ទូច ស្រឿន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-28",
              "name": "សុខ ហេង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-29",
              "name": "យុង ម៉ៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-30",
              "name": "សាលារៀនសុវណ្ណភូមិ",
              "amountRiel": 180000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-31",
              "name": "សៅ សំបូរ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-32",
              "name": "ផន ដារិន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-33",
              "name": "ម៉ារ៉ានី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-34",
              "name": "រិទ្ធ+វួច",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-35",
              "name": "រិទ្ធ+ណារុន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-36",
              "name": "គិត សុខនីម និងស្វាមី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-37",
              "name": "រិន  រស្មី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-38",
              "name": "ឧ.ស ហ៊ី ម៉េង ឧ.សិ ម៉ម លាងហៃ និងកូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-39",
              "name": "លោកស្រី ឱក ដានី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៦-40",
              "name": "ឧ.ស ងិន ថន និងឧ.សិ ព្រុំ សុខលីម",
              "amountRiel": 0,
              "amountUsd": 100,
              "note": "(ពិតាន និងបេតុង)"
            },
            {
              "id": "បិណ្ឌ៦-41",
              "name": "សុភាបាយសី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌ៦-42",
              "name": "តួ វិចិត្រ និងភរិយា",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌ៦-43",
              "name": "លោកឡុច សេងម៉ាច",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            },
            {
              "id": "បិណ្ឌ៦-44",
              "name": "ឧ.ស ហោ ចាន់ បូ និងភរិយា ហ៊ាប ធារី",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន ១ម)"
            }
          ]
        },
        "បិណ្ឌទី ៧": {
          "label": "បិណ្ឌទី ៧",
          "subtitle": "បិណ្ឌទី០៧ ថ្ងៃទី ១៤ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ៧-8",
              "name": "ក្រុមវេនបិណ្ឌទី០៧ ជំទាវ កុល ធារិន",
              "amountRiel": 1000000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-9",
              "name": "ក្រុមវេនបិណ្ឌទី០៧ វេជ្ជបណ្ឌិត ប៉ោ នរិន្ទ",
              "amountRiel": 500000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-10",
              "name": "បាត់ ស្រីអូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-11",
              "name": "លោកស្រី សេង រតនា និងស្វាមី ព្រមទាំងបុត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-12",
              "name": "សារ៉េត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-13",
              "name": "នន់ ចន្ទដារា ធីម ណារិន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-14",
              "name": "ម៉ាក់យាយរី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-15",
              "name": "យាយ ធឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-16",
              "name": "អៃ ហួរ និងក្រុមគ្រួសារ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-17",
              "name": "មាស លីន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-18",
              "name": "ស្រ៊ុន ពេជ្រសុផានិត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-19",
              "name": "ហួរ ថាត និងភរិយា",
              "amountRiel": 0,
              "amountUsd": 10,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-20",
              "name": "ស៊ា គិមសាយ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-21",
              "name": "ឧ.សិ ហុង លាងអាយ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-22",
              "name": "ដា សុវណ្ណេត",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-23",
              "name": "លោក ម៉ៅ សុភារ៉េត និងលោកស្រី ទឹម សោភា និងកូន",
              "amountRiel": 26000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-24",
              "name": "លោក ហឿនសីហា និងឆិ ស្រីនី និងកូន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-25",
              "name": "ងួន សុភាព",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-26",
              "name": "ឈុន ស៊ីនឿន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-27",
              "name": "ឧ.សិ ឡាង​ គី​",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-28",
              "name": "ឧ.សិ សាន គឹមលី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-29",
              "name": "ណា​ រិន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-30",
              "name": "វ៉ា លាងខេង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-31",
              "name": "ឈន បុប្ផា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-32",
              "name": "សុខ នាថ និង លីណារីន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៧-33",
              "name": "លោកតាស៊ី និងភរិយា ព្រមទាំងកូន",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៨": {
          "label": "បិណ្ឌទី ៨",
          "subtitle": "បិណ្ឌទី០៨ ថ្ងៃទី ១៥ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ៨-8",
              "name": "ក្រុមវេនបិណ្ឌទី០៨",
              "amountRiel": 3150000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-9",
              "name": "យាយៗក្នុងវត្ត",
              "amountRiel": 55000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-10",
              "name": "ឧ.ស ង៉ូវ ងួនស្រ៊ាង ឧ.សិ ពេញ ស៊ាងណេង",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": "(ពិតាន ០.៥ម)"
            },
            {
              "id": "បិណ្ឌ៨-11",
              "name": "លោកយាយ  ផល",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-12",
              "name": "ប៉ាល់ ចាន់ថុល",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-13",
              "name": "សេង សាវី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-14",
              "name": "ឧ.សិ អ៊ុន អូន +កូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-15",
              "name": "ជាជីង តន្រ្តីសម័យ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-16",
              "name": "សួន​គន្ធា +ស៊ាម លី កូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-17",
              "name": "នួន ស៊ីណែត +ស៊ាម ទ័ង និងកូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-18",
              "name": "លី អេងលី+ ស៊ាម ហ្គេក និងកូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-19",
              "name": "ជា ឆេងអន +ម៉េង និងកូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-20",
              "name": "ជា ឆេងឈាន់ + នី និងកូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-21",
              "name": "មាន ប៊ុនហ៊ាន +យ៉ង សៀកលី កូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-22",
              "name": "លោក កូវ គីមស្រេង",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-23",
              "name": "លោក លីវ លាងហ៊ី និងភរិយា ព្រមទាំងបុត្រ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-24",
              "name": "អ្នកស្រី នូ​ ចាន់ធី និងកូនចៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-25",
              "name": "លោក អ៊ឹង ផូលីម​និងភរិយា កូនចៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-26",
              "name": "ឡុង ផានី និងស្វាមី ព្រមទាំងបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-27",
              "name": "រ៉េត រតនា និងស្វាមី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-28",
              "name": "ចាប ភក្តីចិន្តា និងស្វាមី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-29",
              "name": "អ៊ឹង សុវឌ្ឍនៈ",
              "amountRiel": 21000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-30",
              "name": "លោក លាង សុភា និងភរិយា ព្រមទាំបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-31",
              "name": "លោក អំ សំអាត និងភរិយា និងបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-32",
              "name": "ម៉ៅ សិទ្ធី និងភរិយា ព្រមទាំងបុត្រ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-33",
              "name": "ឡូញ ចាន់ឌី និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-34",
              "name": "លោកតា សៀក​សាំង និងលោកយាយ សុខ គាង",
              "amountRiel": 70000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-35",
              "name": "គ្រុយ ណាវី និងបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-36",
              "name": "ឃិន វុទ្ធី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-37",
              "name": "ទុយ ស្រ៊ុន ម៉ៅ សុធីតា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-38",
              "name": "ងួន សំឌៀប ភរិយា ព្រមទាំងកូន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-39",
              "name": "ម៉ម ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-40",
              "name": "តាំង កេហ៊ាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-41",
              "name": "អ៊ឹង​សុខា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-42",
              "name": "ធឹម វេ +សុខ ស៊ីណាត",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-43",
              "name": "អ៊ុន ស៊ាងហៃ ម៉ត់ ម៉េងលាប",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-44",
              "name": "អ៊ុត វណ្ណៈ និងលឹម ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-45",
              "name": "លោក​សួ និងភរិយា",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-46",
              "name": "ស៊ឹម ស្រ៊ុន និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-47",
              "name": "គី សុខឈួន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-48",
              "name": "យាយ យីម",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-49",
              "name": "វ៉ាន គីមហុង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-50",
              "name": "ហូ រដ្ឋា",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-51",
              "name": "អ៊ូ អ៊ុនស៊ុយ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-52",
              "name": "លោកគ្រូ ខៀវ ឈុនលី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-53",
              "name": "ឌៀប សុខគីន និងកូនៗ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-54",
              "name": "ប៊ុត ម៉ាឡៃ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-55",
              "name": "ប៊ុត ឆៃអ៊ាង",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-56",
              "name": "ម៉ូលីកា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-57",
              "name": "ប៉ុប ពេជ្រ ចំណាន វិសាល",
              "amountRiel": 2000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-58",
              "name": "អ៊ី ឡេង",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-59",
              "name": "អ៊ី ប៉ាក់",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-60",
              "name": "ប៊ុន ធី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-61",
              "name": "ហេង ណាលុច និងភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ៨-62",
              "name": "ឧ.ស ស៊ីម ស្រ៊ុន ឧ.សិ ឡាយ ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ៩": {
          "label": "បិណ្ឌទី ៩",
          "subtitle": "បិណ្ឌទី០៩ ថ្ងៃទី ១៦ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌទី៩-8",
              "name": "ក្រុមវេនបិណ្ឌទី០៩",
              "amountRiel": 300000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-9",
              "name": "សាលាបញ្ញាសាស្ត្រ",
              "amountRiel": 600000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-10",
              "name": "ក្រុមវេណឧ.សិ សៀវ ហេង",
              "amountRiel": 500000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-11",
              "name": "លោក ស សារិន និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-12",
              "name": "យាយ ហ៊ីង និងស្វាមី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-13",
              "name": "ណុល លីហ៊ាង និងកូន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-14",
              "name": "ព្រុំ សារុំ និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-15",
              "name": "ស្រ៊ុន សុចិត្រា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-16",
              "name": "ជឿន និងណាត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-17",
              "name": "ឧ.ស ស៊ាង សឿន ឧ.សិ ស្រ៊ី កល្យាណ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-18",
              "name": "ជាង លឿន និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-19",
              "name": "អេតមីន កំពង់ចាមកំពង់ចិត្ត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": "(អេស៊ី)"
            },
            {
              "id": "បិណ្ឌទី៩-20",
              "name": "តាឈឿន យាយណាត និងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-21",
              "name": "តាអន យាយណាត និងកូនចៅ",
              "amountRiel": 60000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-22",
              "name": "យាយ ឡា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-23",
              "name": "យាយ តុង",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-24",
              "name": "យាយ សួន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-25",
              "name": "យាយ ខុំ",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-26",
              "name": "លោក​ជាប អ៊ាន់ លោកស្រី សៅ​នាថ ព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-27",
              "name": "ចៅសង្កាត់ ឃាង ស៊ីផាន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌទី៩-28",
              "name": "ឧ.សិ អ៊ុង វឌ្ឍនា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ១០": {
          "label": "បិណ្ឌទី ១០",
          "subtitle": "បិណ្ឌទី១០ ថ្ងៃទី ១៧ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ១០-8",
              "name": "ក្រុមវេនបិណ្ឌទី១០ ភូមិបឹងស្នាយទាំងមូល",
              "amountRiel": 440000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-9",
              "name": "រដ្ឋបាលខេត្តកំពង់ចាម",
              "amountRiel": 1000000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-10",
              "name": "ទេព ចំរើន ស៊ីផារ៉ា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-11",
              "name": "ម៉ម គីមហ៊ន់",
              "amountRiel": 25000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-12",
              "name": "ខុន ណៃស្រ៊ី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-13",
              "name": "លោកតាសុខ ឆុំ +ភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-14",
              "name": "លី ប៊ុនថាត់",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-15",
              "name": "គី មន្ថា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-16",
              "name": "លោកយាយ ស៊ឹម ម៉ៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-17",
              "name": "ឧ.ស ចាន់​សុខុម ឧ.សិ ចាប ចន្ថា ព្រមទាំងក្រុមគ្រួសារ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១០-18",
              "name": "សោ ភា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-19",
              "name": "លោកស្រី យ៉ុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-20",
              "name": "សាបេត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-21",
              "name": "យាយ ស៊ីន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-22",
              "name": "គឹម ឌី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-23",
              "name": "អ៊ឹង ប៊ួយហ៊ាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-24",
              "name": "ឧ.សិ ឃួន សាឃីម",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-25",
              "name": "លោក ភាច និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-26",
              "name": "ម៉ៅ ថារី ម៉ៅ សុខឃឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-27",
              "name": "អ្នកស្រីហុងសោភា ព្រមទាំងបុត្រ",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-28",
              "name": "លោក ម៉ក់សំបូរ លោកស្រីចាន់ធីន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១០-29",
              "name": "អង្គការ BSDA",
              "amountRiel": 200000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១០-30",
              "name": "ធឹម អឿ សុខស៊ីណាត",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១០-31",
              "name": "រស់​សុខុម ប៊ុត សំអាត",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១០-32",
              "name": "ឧ.សិ សុខ ថាន តាតន យាយ អ៊ាង",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            }
          ]
        },
        "បិណ្ឌទី ១១": {
          "label": "បិណ្ឌទី ១១",
          "subtitle": "បិណ្ឌទី១១ ថ្ងៃទី ១៨ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ១១-8",
              "name": "ក្រុមវេនបិណ្ឌទី១១",
              "amountRiel": 695000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-9",
              "name": "រដ្ឋមន្ត្រីក្រសួងធម្មការ និងសាសនា",
              "amountRiel": 11000000,
              "amountUsd": 2500,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-10",
              "name": "លោកតា កន ថេន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-11",
              "name": "គីម ចន្ទមូលី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-12",
              "name": "តាផាន យាយណុល",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-13",
              "name": "យាយ អ៊ន់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-14",
              "name": "ក្រុមតាសាត បឹងបាសាក់",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-15",
              "name": "តាថុន យាយអិត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-16",
              "name": "យាយ យួន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-17",
              "name": "យាយ សៀប",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-18",
              "name": "ពុទ្ធបរិស័ទ ភូមិកោះប្រាក់",
              "amountRiel": 223000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-19",
              "name": "យាយ នីន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-20",
              "name": "យាយ ឡូត ព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-21",
              "name": "តាថេន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-22",
              "name": "យាយអេន",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-23",
              "name": "យាយហួយ ព្រមទាំងកូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-24",
              "name": "លោក ឡូង វិសាល និងស៊ឹង ស្រីមួយ ព្រមទាំងបុត្រ",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": "( អេស៊ី)"
            },
            {
              "id": "បិណ្ឌ១១-25",
              "name": "យាយ ផេង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-26",
              "name": "យាយ លន់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-27",
              "name": "យាយ រ៉េត",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-28",
              "name": "លោកស្រី សុខ លីន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-29",
              "name": "យាយ រុំ",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-30",
              "name": "យាយ រុន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-31",
              "name": "យាយ ហួរ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-32",
              "name": "ទួន សាមុត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-33",
              "name": "យាយធឿន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-34",
              "name": "ប៉ិច ខាំខូយ និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-35",
              "name": "ស៊ា ផល្លា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-36",
              "name": "លោកយាយ ម៉ត់ យ៉ន",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-37",
              "name": "ឧ.សិ ស៊ាង ញ៉",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-38",
              "name": "ខៀ អ៊ីឆន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-39",
              "name": "ធឿន ណាន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-40",
              "name": "អឿន ធឿន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-41",
              "name": "ខូវ គ្រី",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-42",
              "name": "ពេជ្រ សុផល",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-43",
              "name": "គ្រូ ម៉ុង យាយ សេក",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-44",
              "name": "ពៅ ស្រីល័ក្ខ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-45",
              "name": "ម៉េង រុន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-46",
              "name": "អេង +ស្រីលី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-47",
              "name": "តាអូន យាយទូច",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-48",
              "name": "សេង ស្រីរ័ត្ន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-49",
              "name": "យាយ អុក និងកូនចៅ",
              "amountRiel": 160000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-50",
              "name": "គ្រួសារ យាយស្រឿន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-51",
              "name": "យាយ ហួរ នី +ស្រីពៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-52",
              "name": "ម៉ៅ ប៊ុនថន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-53",
              "name": "តាឆន ចំរើន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-54",
              "name": "នី ញឿន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-55",
              "name": "ឧ.សិ សាំង សាម៉ុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-56",
              "name": "សាំង ចាន់ធីប",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-57",
              "name": "មួក ចាន់ថន និងស្វាមី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-58",
              "name": "តាហម",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-59",
              "name": "យាយ ស្រ៊ាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-60",
              "name": "ធីម ចន្ធូ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-61",
              "name": "តាឈឿង យាយទ្រី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-62",
              "name": "លោកគ្រូម៉ៅ និងភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-63",
              "name": "តាស៊ាម យាយរុន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-64",
              "name": "យាយ យោន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-65",
              "name": "លោកស្រី មួន វណ្ណី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-66",
              "name": "ម៉ៃ ចាន់ធូរ ផល រដ្ឋា ព្រ​មទាំងកូន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-67",
              "name": "ឧ.សិ ឃុត ប៊ុនណាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-68",
              "name": "ហុន និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-69",
              "name": "ឧ.ស យោន លាងហូ ឧ.សិ សៅ សម្បត្តិ ព្រមទាំងកូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "(ពិតាន0.5ម)"
            },
            {
              "id": "បិណ្ឌ១១-70",
              "name": "ហឿន គឹមហុង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-71",
              "name": "ធួន​សម",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-72",
              "name": "ធួន សុធាន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-73",
              "name": "គីមផាន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-74",
              "name": "ឡា សារៈ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-75",
              "name": "អឿន ចាន់ថន និងភរិយា",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-76",
              "name": "បូ+សីរ៉ាត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-77",
              "name": "ម៉ៅ ស៊ីណា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-78",
              "name": "យាយ ស៊ាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-79",
              "name": "យាយ ភាង",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-80",
              "name": "យាយតៃ និងកូនចៅ",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-81",
              "name": "ស៊ាង ហួរ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-82",
              "name": "លីន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-83",
              "name": "ទីន សុបិន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-84",
              "name": "អ៊ុំ សុផា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-85",
              "name": "យាយ លីន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-86",
              "name": "តា ធួន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-87",
              "name": "តាសាយ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-88",
              "name": "ធី ទូច",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-89",
              "name": "អឿន ស៊ាងអាន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-90",
              "name": "ទូច ធេង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-91",
              "name": "តាថន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-92",
              "name": "ឧ.ស ស៊ាង ហាក់ ឧ.សិ អ៊ាង ឆេង",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-93",
              "name": "ឆេន ស្រី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-94",
              "name": "តាឆែម យាយណាក់",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-95",
              "name": "ចាន់ថន សាវ៉ាត",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-96",
              "name": "ថេត ចាន់នី",
              "amountRiel": 70000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-97",
              "name": "ឧ.ស ខៀវ ឈុនឡាយ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-98",
              "name": "យាយណៃ កូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-99",
              "name": "កូនចៅ តាគាត យាយផេង",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-100",
              "name": "ហួន យឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-101",
              "name": "សម្បត្តិ ទាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-102",
              "name": "ស្រឿន ធីតា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-103",
              "name": "វិបុល ចន្នី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-104",
              "name": "ហាក់ អ៊ីម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១១-105",
              "name": "លោកស្រី មួន វណ្ណី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-106",
              "name": "ឧ.ស ម៉ៃ រ៉េន ឧ.សិ ទួន ឈីម និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-107",
              "name": "លោកគង់ គាត លោកស្រី ប្រិញ សុផល",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "( អេស៊ី) (ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-108",
              "name": "ឧ.សិ ឃ្លះ ឃីម",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-109",
              "name": "ឧ.សិ ខាត់​គីម",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-110",
              "name": "ឧ.សិ ទូច ថៃ និងឧ.សិ ហុង ចន្ថា ព្រមទាំងបុត្រ",
              "amountRiel": 0,
              "amountUsd": 60,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-111",
              "name": "ឧ.សិ ហោ យោន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-112",
              "name": "ឧ.សិ អ៊ឹម សារ៉ូមព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-113",
              "name": "ឧ.សិ យ៉េង ស្រ៊ា ព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-114",
              "name": "លោកតារស់ វ៉ាន់ និងឧ.សិ អេង​ឈុនឡេង កូនចៅ",
              "amountRiel": 400000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-115",
              "name": "ឧ.សិ ឈីន ឈុនលី លោកស៊ិន ហ៊ាន",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-116",
              "name": "ឧ.សិ ស៊ូ រ៉ុន",
              "amountRiel": 0,
              "amountUsd": 100,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-117",
              "name": "ឧ.សិ សេង ប៉ាច",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-118",
              "name": "ឧ.ស ជី សុខ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-119",
              "name": "តាការ៉េម និងភរិយា",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១១-120",
              "name": "ឧ.ស បុល សុខគា និងលោកស្រី សាមហ៊ី អេងលន់ ព្រមទាំងបុត្រ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-121",
              "name": "ឧ.សិ ទូច ចាន់ថា ព្រមទាំងកូនចៅ",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១១-122",
              "name": "ឧ.ស​ឈីន វិបុល ឧ.សិ ជីន នាង",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            }
          ]
        },
        "បិណ្ឌទី ១២": {
          "label": "បិណ្ឌទី ១២",
          "subtitle": "បិណ្ឌទី១២ ថ្ងៃទី ១៩ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ១២-8",
              "name": "ក្រុមវេនបិណ្ឌទី១២",
              "amountRiel": 0,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-9",
              "name": "គ្រូ ញឹមសាបាត់",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-10",
              "name": "ម៉ុង ហម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-11",
              "name": "លោកស្រី នាវ ប៊ុនណៃ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-12",
              "name": "ឧ.សិ មាន ចន្ថា +ហេង គិមស្រ៊ាន",
              "amountRiel": 55000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-13",
              "name": "វេនយាយ ឡៃ ក្រុមវេន១២",
              "amountRiel": 110000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-14",
              "name": "យ៉េក ហួង និងកូនស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-15",
              "name": "ឧ.សិ ឃុយ ស៊ីម",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-16",
              "name": "ឧ.សិ តឹក គីមយឿន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-17",
              "name": "ឧ.សិ ធៀម ស៊ីមវ៉ាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-18",
              "name": "ឧ,សិ ញ៉ ណារី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-19",
              "name": "ឧ.សិ ឃុយ យាយឡៃ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-20",
              "name": "ឧ.សិ គឹម ណារិន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-21",
              "name": "ឧ.សិ រស់​ខា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-22",
              "name": "ឧ.សិ នួន សុថាន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-23",
              "name": "ឧ.សិ ពិន​ស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-24",
              "name": "ឧ.សិ គាត សុវាត់",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-25",
              "name": "យាយ ណៃ តាអឿន",
              "amountRiel": 25000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-26",
              "name": "សុង មករា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-27",
              "name": "ឧ.សិ មុំ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-28",
              "name": "អាត សុខឃី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-29",
              "name": "សាក់​ស្រីអូន",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-30",
              "name": "តាប៉ិត យាយញេត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-31",
              "name": "កូនចៅលោកតានួន ជី ម៉ែ ស៊ុយ អយ",
              "amountRiel": 310000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-32",
              "name": "ឧ.ស ថូ ម៉ាក់ ឧ.សិ អឿង សារ៉េត",
              "amountRiel": 0,
              "amountUsd": 500,
              "note": "(ពិតាន៨.៣៣)"
            },
            {
              "id": "បិណ្ឌ១២-33",
              "name": "លោកស្រី តួ គីមអ៊ន និងគ្រួសារ",
              "amountRiel": 80000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-34",
              "name": "ឡាង វិរៈ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-35",
              "name": "កុង ហេង យាយ ហ៊ាន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-36",
              "name": "នង ស៊ីនន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-37",
              "name": "អាន សំណាង និង ចេង ចាន់ធី +កូនចៅ",
              "amountRiel": 25000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-38",
              "name": "ឧ.សិ លន់ ចាន់ធូ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-39",
              "name": "ចេប សុទ្ធី និងផេន សុផារី និងកូនៗ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-40",
              "name": "ឧ.សិ លន់ ធា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-41",
              "name": "សុខ សំណាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-42",
              "name": "បង",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-43",
              "name": "គ្រូឆេង យាយញ៉",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-44",
              "name": "ភី ម៉េងហ៊ន់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-45",
              "name": "ឧ.ស ឈិន លួន ឧ.សិ យិន គឹម ហ៊ន់",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-46",
              "name": "ហ៊ួ ស៊ីចាន់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-47",
              "name": "លោកប៉ាវ ចន្ធី សុខា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-48",
              "name": "សុភ័ក្ត ស្រីនាង",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-49",
              "name": "ឧ.សិ អេង ហ៊ល និងកូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-50",
              "name": "លោកគ្រូ ជួន ប៉ូឡែត និងភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-51",
              "name": "លោក សុខ ចំរើន និងភរិយា",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-52",
              "name": "ចែស្រី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១២-57",
              "name": "ក្រុមវេន បិណ្ឌទី ១២",
              "amountRiel": 1335000,
              "amountUsd": 500,
              "note": ""
            }
          ]
        },
        "បិណ្ឌទី ១៣": {
          "label": "បិណ្ឌទី ១៣",
          "subtitle": "បិណ្ឌទី១៣ ថ្ងៃទី ២០ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ១៣-8",
              "name": "ក្រុមវេនបិណ្ឌទី១៣",
              "amountRiel": 300000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-9",
              "name": "ឧ.ស ឃី ហោ ឧ.សិ យឹម គឹមលាង និងកុនចៅ",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-10",
              "name": "ង៉ូវ ឈុន",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-11",
              "name": "ឈាង លីមបួន និងកូនចៅ0",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-12",
              "name": "ការីម វណ្ណី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-13",
              "name": "ទីង​ តៃយូ និងទីង តៃយី",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-14",
              "name": "លោក សាន ប៉ោង",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-15",
              "name": "សាន គីមស្រេង និងកូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-16",
              "name": "ប៉ុនជា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-17",
              "name": "ឧ.ស ប៉ាយ សុភី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-18",
              "name": "ស៊ិន ប៉េងលាភ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-19",
              "name": "ថេត ហុងព្រមទាំងបងប្អូន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-20",
              "name": "ពេទ្យឡាយ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-21",
              "name": "វី ស្រីលាវ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-22",
              "name": "ទ្រី មួយទាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-23",
              "name": "សប្បុរស",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៣-24",
              "name": "ឧ.សិ ក្រិន តេងឡាច និងស្វាមីព្រមទាំងកូន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-25",
              "name": "លោកហាក់ ណាវី និងលោកស្រី ម៉េង សុខន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-26",
              "name": "ឧ.ស​ទឹម ភារុន និងភរិយា",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-27",
              "name": "លោក ប៉ាវ ចេតនា និងភរិយាព្រមទាំងកូនចៅ",
              "amountRiel": 0,
              "amountUsd": 60,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-28",
              "name": "ឧ.សិ គ្រុយ វារិន ព្រមទាំងកូនចៅ",
              "amountRiel": 40000,
              "amountUsd": 50,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-29",
              "name": "ឧ.សិ គ្រុយ​វារិន",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតានម)"
            },
            {
              "id": "បិណ្ឌ១៣-30",
              "name": "លោក សោម ផល្លា និងលោកស្រី ម៉េង កណ្យាណ",
              "amountRiel": 300000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-31",
              "name": "ឧ.សិ ហង្ស ប៊ុនផល ព្រមទាំងកូនចៅ",
              "amountRiel": 300000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-32",
              "name": "ឧ.សិ ស៊ាម ផេង ឧ.សិ ថៃ សម្ភស្ស",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៣-33",
              "name": "លោកវេជ្ជបណ្ឌិត លាន សុភ័ក្តិ និងភរិយា ព្រមទាំងបុត្រ",
              "amountRiel": 200000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            }
          ]
        },
        "បិណ្ឌទី ១៤": {
          "label": "បិណ្ឌទី ១៤",
          "subtitle": "បិណ្ឌទី១៤ ថ្ងៃទី ២១ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "បិណ្ឌ១៤-8",
              "name": "ក្រុមវេនបិណ្ឌទី១៤",
              "amountRiel": 0,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-9",
              "name": "ឧ.ស សែត ផេង ព្រមទាំងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-10",
              "name": "តាឈុំ យាយយ៉ាន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-11",
              "name": "សួង សាម៉ាច និងកូន",
              "amountRiel": 26000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-12",
              "name": "សាន កុសល និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-13",
              "name": "ម៉ាង វណ្ណី ព្រមទាំងបុត្រ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-14",
              "name": "យិន សុភ័ក្រ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-15",
              "name": "ភី ហៀក",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-16",
              "name": "ពិន សុភាព+សាក់",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-17",
              "name": "កែវ រតនៈ លឹម ស៊ីលោត",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-18",
              "name": "សែម ហ៊ាង ឯម សុខចាន់ ព្រមទាំងបុត្រ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-19",
              "name": "ទឹម ផែង",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-20",
              "name": "ឈាង ប៊ុនហ៊ាង",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-21",
              "name": "សប្បុរសជន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-22",
              "name": "ឧ.ស ងួន ស៊ីមអាន និងភរិយា",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-23",
              "name": "សួរ ចាន់ថុល",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-24",
              "name": "សួរ ចាន់ថុល",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-25",
              "name": "ដួង ស្រ៊ាន់",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-26",
              "name": "សុភាព",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-27",
              "name": "គីម ហុង+ ខាតិ ពិសី",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-28",
              "name": "ឧ.សិ យុត្ត",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-29",
              "name": "ស្រីមុំ",
              "amountRiel": 2000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-30",
              "name": "រ៉ាឌី ចាន្ធី ព្រមទាំងបុត្រ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-31",
              "name": "លោកស្រី លូ ស៊ីលីម",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-32",
              "name": "សេង ស័ក្តិ ភារ៉ា និងភរិយា ព្រមទាំងបុត្រ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-33",
              "name": "អ៊ូ សុគន្ធី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-34",
              "name": "លោក ហេង ជា ប៉ូច សុផា ព្រមទាំងបុត្រ",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-35",
              "name": "លោកយាយ ដាំស្រ៊ាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-36",
              "name": "ជា លីហេង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-37",
              "name": "ឯម សុខឃឿន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-38",
              "name": "ឧ.ស សេង ឈុន ឧ.សិ ស៊ីន ឆេង",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-39",
              "name": "ឈាន ពៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-40",
              "name": "អៀម សុខា​ និងស្វាមី",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-41",
              "name": "កែវ ពិចិត្រពេជ្ជរ៉ា ហេង សុវណ្ណ និងកូន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-42",
              "name": "អៀម សុខ និងស្វាមី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-43",
              "name": "លោកស្រី ពែក គិមហាន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-44",
              "name": "លោក ជា​ស៊ីផូ និងកូន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-45",
              "name": "ឈាង សុធន",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-46",
              "name": "អំ+បូរ៉ុម",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-47",
              "name": "ឧ.សិ អ៊ឹង សុខអាន កូនចៅ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-48",
              "name": "ពែក គីមហ៊ន់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-49",
              "name": "ពែក គឹមហឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-50",
              "name": "ពែក ស៊ីមន និងស្វាមី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-51",
              "name": "សាត សាអែម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-52",
              "name": "ឧ.សិ​នង ឆាចព្រមទាំងកូន",
              "amountRiel": 70000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-53",
              "name": "ជុន សុណារ៉ា",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-54",
              "name": "ទៀង ផេង និងភរិយា ព្រមទាំងកូន",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-55",
              "name": "ព្រូ លាងហ៊ត់",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-56",
              "name": "ឃី វិច្ឆិកា +ម៉ៅ ពន្លឺ",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-57",
              "name": "ឧ.សិ ប៉ែន សាយីវ ឧ.ស​ខឹម យ៉ន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-58",
              "name": "ស្រីហ័ង ពេជ្រ + លី ល័ក្ខរមនា+ឧ.សិ ថោង សាវ៉ុន",
              "amountRiel": 33000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-59",
              "name": "ស៊ុន ស្រីល័ក្ខ និងស្វាមី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "បិណ្ឌ១៤-60",
              "name": "លោក ចាន់ ឈឿង ឧ.សិ គិត ចាន់មូលី និងក្រុមគ្រួសារ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "បិណ្ឌ១៤-61",
              "name": "ឧ.សិ ទ្រី នី",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១៤-62",
              "name": "ឧ.សិ ចាន់​សាវី",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១៤-63",
              "name": "ឧ.សិ​ហេង ស្រី",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១៤-64",
              "name": "សប្បុរសជន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "បិណ្ឌ១៤-65",
              "name": "ឧ.សិ គ្រុយ ចាន់នី ឧ.ស លាវ គង់ហេង និងកូនចៅ",
              "amountRiel": 3000000,
              "amountUsd": 0,
              "note": "(ពិតាន១.៥ល) (បន្ទប់ទឹក១.៥ល)"
            },
            {
              "id": "បិណ្ឌ១៤-66",
              "name": "គ្រុយ លាងស៊ីម",
              "amountRiel": 0,
              "amountUsd": 120,
              "note": "(ពិតាន២ម)"
            },
            {
              "id": "បិណ្ឌ១៤-67",
              "name": "ហ៊ន ស្រីម៉ាប់",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            }
          ]
        },
        "ថ្ងៃភ្ជុំបិណ្ឌធំ": {
          "label": "ថ្ងៃភ្ជុំបិណ្ឌធំ",
          "subtitle": "ភ្ជុំបិណ្ឌ ថ្ងៃទី ២២ខែកញ្ញា ឆ្នាំ២០២៥",
          "donors": [
            {
              "id": "ភ្ជុំបិណ្ឌ-8",
              "name": "ឧ.សិ ជួន សាម៉េន និងកូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-9",
              "name": "លោកគ្រូ ជួង ឡេង និងអ្នកស្រី ជួន សាម៉ុល",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-10",
              "name": "លោកធា និងភរិយា",
              "amountRiel": 12000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-11",
              "name": "យាយ យុត្ត",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-12",
              "name": "ឧ.ស ឈាង លីមហួន និងកូនចៅ",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-13",
              "name": "យាយ ឌៀប សុង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-14",
              "name": "ជឹង ឈុនហុង ងួន សុខណាវី ព្រមទាំងបុត្រ",
              "amountRiel": 0,
              "amountUsd": 120,
              "note": "(ពិតាន២ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-15",
              "name": "ងួន សុខន",
              "amountRiel": 0,
              "amountUsd": 120,
              "note": "(ពិតាន២ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-16",
              "name": "លោក អ៊ឹង ជាហ៊ាង + អ៊ឹង សុគន្ធា កូនចៅ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-17",
              "name": "ប៉ែន សារ៉ន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-18",
              "name": "អ៊ឹង ពៅ+រិទ្ធ",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-19",
              "name": "ចែអាង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-20",
              "name": "ហេង ឈីវលាភ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-21",
              "name": "អឿន ចាន់ធី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-22",
              "name": "ចែ សុវត្ថានា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-23",
              "name": "មាន មួយហួរ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-24",
              "name": "ឧ,សិ ស្រី ព្រមទាំងកូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-25",
              "name": "ឡេង សុនារម្យ និងភរិយា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-26",
              "name": "សុធា រក្សា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-27",
              "name": "ឧ.សិ ហុយ វៀន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-28",
              "name": "ចន្ទ ដារា +នីន",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-29",
              "name": "ឧ.ស ឡេង អូន​ និងភរិយា ព្រមទាំងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-30",
              "name": "ទាយិកា ប្រាក់ ម៉ាលីន ហៅស្រី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-31",
              "name": "រស់ សុគន្ធ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-32",
              "name": "ឧកញ៉ា សុខហ៊ាង ជំទាវវ លីម ឆេងគាង",
              "amountRiel": 0,
              "amountUsd": 60,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-33",
              "name": "លោកនូវ មុន្នីរិទ្ធ លោកស្រី សុខ សុគន្ធារី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-34",
              "name": "ម៉ៃ គឹមហុង",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-35",
              "name": "ផេង លីនណា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-36",
              "name": "ហេង សុភា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": "(កុង)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-37",
              "name": "ពៅ និតា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-38",
              "name": "វ៉ាន់ សាវី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-39",
              "name": "លោក គាន ងន់លី អ្នកស្រី ផេង សុផាណែត",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-40",
              "name": "ប្រ៉ុយ ណាត",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-41",
              "name": "ចិត",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-42",
              "name": "ម៉ៅ ស្រន",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-43",
              "name": "យៀន វ៉ាន់ណា",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-44",
              "name": "ប៉ាវ នារតី តាំង ចាន់ណេង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-45",
              "name": "កែវ កញ្ញារីទ្ធ ឌួក និមល",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-46",
              "name": "ម៉ុក ចាន់ថាំ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-47",
              "name": "វុទ្ធី+ម៉ាឡៃ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-48",
              "name": "ប៉ៃ ថារី",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-49",
              "name": "ហេង ផល្លា +ហួង រចនា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-50",
              "name": "សុ វណ្ណឌី +សុ ធារី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-51",
              "name": "លោកយាយ ស៊ុន សុខុម",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-52",
              "name": "សាម សុខា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-53",
              "name": "ផា ពៅ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-54",
              "name": "ចន្នី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-55",
              "name": "ហយ សៀកម៉ី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-56",
              "name": "កូនចៅ តាឈុនលី យាយរ៉េត",
              "amountRiel": 260000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-57",
              "name": "ឧ.សិ ឃី បូចន្ទ ព្រមទាំងកូនចៅ",
              "amountRiel": 0,
              "amountUsd": 20,
              "note": "(កុង)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-58",
              "name": "ណេត ណៃហួយ",
              "amountRiel": 60000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-59",
              "name": "នី លីម+ញ៉ ឆូ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-60",
              "name": "សុឃឿន និងស្វាមី ព្រមទាំងបុត្រ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-61",
              "name": "លោក អេង បូណា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-62",
              "name": "យឹម ចាន់ធឿន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-63",
              "name": "សុខធា + យិន ឈិន",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-64",
              "name": "សុខឃីម និងកូនចៅ",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-65",
              "name": "ភី នាង",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-66",
              "name": "វីរៈសាល",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-67",
              "name": "ចែ គីមស៊ី និងស្វាមី និងបុត្រ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-68",
              "name": "ឡេង សុផល",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-69",
              "name": "ម៉េង ទ្រី គ្រុយ វារិន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-70",
              "name": "អ៊ុន ហេង",
              "amountRiel": 60000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-71",
              "name": "គីម សួរ និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-72",
              "name": "ជិន ជូលីណា",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-73",
              "name": "ម៉ុក ពន្លក និងកូនចៅ",
              "amountRiel": 42000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-74",
              "name": "ញ៉ាន ប៊ុនធីម",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-75",
              "name": "ធីម លេនឌី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-76",
              "name": "អ៊ាង គឹមយូ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-77",
              "name": "ម៉ម អ៊ាមឃួន ឡៅ ណៃអេង",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-78",
              "name": "ឈី ប៉ូលីន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-79",
              "name": "សុខនឿន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-80",
              "name": "សុខនៅ ស្រីឆេង",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-81",
              "name": "សែត សុផាត ឯក ពិសី",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-82",
              "name": "សុខ សុភាវដ្ដី និងកូនចៅ",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-83",
              "name": "លោកយាយ នង ឆាត និងកូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-84",
              "name": "លោកអេង គីម ស្រ៊ាង និងភរិយា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-85",
              "name": "ចន្ទ ប៊ុននី និងកូនចៅ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-86",
              "name": "ងួន ប៊ុនធួន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-87",
              "name": "ស៊ី វ៉ង ម៉ូរីកា",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-88",
              "name": "ឈេល ចាន់នី",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-89",
              "name": "ចាន់ថន និងគ្រួសារ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-90",
              "name": "កូនចៅ តាស្រ៊ុន",
              "amountRiel": 100000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-91",
              "name": "ហេង ហ៊ាងផេង",
              "amountRiel": 40000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-92",
              "name": "ចន សុខា",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-93",
              "name": "ធួន សំ",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-94",
              "name": "ហួន សុគា",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-95",
              "name": "លោកឆាយ តេក និងភរិយា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-96",
              "name": "ប៉ែន ស្រីនិច្ច",
              "amountRiel": 5000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-97",
              "name": "សំ",
              "amountRiel": 2000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-98",
              "name": "អៀម ភីរម្យ",
              "amountRiel": 15000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-99",
              "name": "ស៊ិន ប៊ុនថន",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-100",
              "name": "អ៊ឹង សុដានី និងក្មួយៗ",
              "amountRiel": 16000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-101",
              "name": "តាំង ហាំងសែ",
              "amountRiel": 10000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-102",
              "name": "លោកតាត សុផារិន និងភរិយា សយ វិជ្ជរ៉ា",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-103",
              "name": "លោក សឿ សុធា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-104",
              "name": "លោក ឈឹម ថៃ និងភរិយា​ព្រមទាំងបុត្រ",
              "amountRiel": 0,
              "amountUsd": 10,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-105",
              "name": "លោក ជុំ បុណ្ណា",
              "amountRiel": 50000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-106",
              "name": "លោកស្រី ជី ស្រីមុំ",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-107",
              "name": "លោក សុខ ភារ៉ា",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": ""
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-108",
              "name": "លោក តុល ធឿន និងលោកស្រី ហេង ចិន្តា កូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-109",
              "name": "លោក ញ៉ុង សុង លោកស្រីវ៉ា ធាវី និងកូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-110",
              "name": "ឧ.សិ ឡាយ ឡៃអេង និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-111",
              "name": "ឧ.ស យី ពឿន ឧ.សិ ហាក់ ហុច និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-112",
              "name": "ឧ.សិ អោក លាងហេង",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-113",
              "name": "ឧ.សិ អ៊ុំ ថេង និងកូនចៅ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-114",
              "name": "លោកហេង ថុល អ្នកស្រី សុង សុខលាង",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(កុង) (ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-115",
              "name": "កូនចៅ តាអ៊ុន យាយថូស",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-116",
              "name": "ឧ.សិ ស៊ាង ញ៉ និងស្វាមី ព្រមទាំងបុត្រ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-117",
              "name": "ឧ.ស សំ​សាគុណ និងឧ.សិ ចាប បញ្ញា និងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-118",
              "name": "អ្នកស្រី ធួន សុធា និងស្វាមី",
              "amountRiel": 30000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-119",
              "name": "អ្នកស្រី ធួន សុខា និងកូន",
              "amountRiel": 20000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-120",
              "name": "លោក សន ចម្រើន អ្នកស្រី ប៊ុនណាន",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "(ពិតាន)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-121",
              "name": "លោក ផល ឧត្តម លោកស្រី ទាង មូលី",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-122",
              "name": "ប្រាក់ ណូម៉ា+អេង ស្រ៊ាន+ហ៊ូវ តារា+លាង វ៉ាន់ថា",
              "amountRiel": 0,
              "amountUsd": 300,
              "note": "(ពិតាន៥ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-123",
              "name": "ឧ.ស ប៉ាវ ពាន ឧ.សិ​ម៉ៅ យោន",
              "amountRiel": 200000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-124",
              "name": "ឧ.សិ អ៊ឹង ថូ លោកវ៉ា សំណាង",
              "amountRiel": 150000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-125",
              "name": "ឧ.សិ ញឹម ល័ក្ខ ព្រមទាំងបុត្រ",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-126",
              "name": "លោកខៀវ អ៊ីម និងភរិយា ស៊ីម ថាត ព្រមទាំងបុត្រ",
              "amountRiel": 0,
              "amountUsd": 100,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-127",
              "name": "ឧ.ស ទូច រីម ឧ.សិ ទូច រ៉ាន",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-128",
              "name": "ឧ.ស កើត សាយ ឧ.សិ យ៉ែន ស្រ៊ាន",
              "amountRiel": 130000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-129",
              "name": "ឧ.សិ រឿង រីម",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-130",
              "name": "ឧ.ស សុក​ អ៊ាង និងឧ.សិ ខូយ ចិន្តា ព្រមទាំងកូនចៅ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-131",
              "name": "លោក ឡូង រំយោល លោកស្រី ឃាន សុភា ព្រមទាំងបុត្រ",
              "amountRiel": 240000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-132",
              "name": "ឧ.សិ ជីន អ៊ាង",
              "amountRiel": 120000,
              "amountUsd": 0,
              "note": "ពិតាន"
            },
            {
              "id": "ភ្ជុំបិណ្ឌ-133",
              "name": "ឧ.ស ស៊ឹង ស៊ាម ឧ.សិ ទុច សារុន និងកូនចៅ",
              "amountRiel": 250000,
              "amountUsd": 0,
              "note": "(ពិតាន១ម)"
            }
          ]
        }
      },
      "belaRows": [
        {
          "id": "bela-1",
          "shiftLabel": "បិណ្ឌទី 1",
          "date": "08-កញ្ញា-2025",
          "kasangRiel": 2788000,
          "kasangUsd": 110,
          "bangsukolRiel": 4054500,
          "bangsukolUsd": 10,
          "phnomKhsachRiel": 2150000,
          "phnomKhsachUsd": 25,
          "radioRiel": 264500,
          "radioUsd": 0,
          "bayBattaboRiel": 378000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-2",
          "shiftLabel": "បិណ្ឌទី 2",
          "date": "09-កញ្ញា-2025",
          "kasangRiel": 3441000,
          "kasangUsd": 0,
          "bangsukolRiel": 1117000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 400000,
          "phnomKhsachUsd": 0,
          "radioRiel": 70000,
          "radioUsd": 0,
          "bayBattaboRiel": 180000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-3",
          "shiftLabel": "បិណ្ឌទី 3",
          "date": "10-កញ្ញា-2025",
          "kasangRiel": 1985000,
          "kasangUsd": 400,
          "bangsukolRiel": 984000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 825000,
          "phnomKhsachUsd": 0,
          "radioRiel": 120000,
          "radioUsd": 0,
          "bayBattaboRiel": 106600,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-4",
          "shiftLabel": "បិណ្ឌទី 4",
          "date": "11-កញ្ញា-2025",
          "kasangRiel": 428000,
          "kasangUsd": 4800,
          "bangsukolRiel": 2480000,
          "bangsukolUsd": 10,
          "phnomKhsachRiel": 1056000,
          "phnomKhsachUsd": 0,
          "radioRiel": 60000,
          "radioUsd": 0,
          "bayBattaboRiel": 175000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-5",
          "shiftLabel": "បិណ្ឌទី 5",
          "date": "12-កញ្ញា-2025",
          "kasangRiel": 990000,
          "kasangUsd": 5,
          "bangsukolRiel": 854000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 418000,
          "phnomKhsachUsd": 0,
          "radioRiel": 85000,
          "radioUsd": 0,
          "bayBattaboRiel": 95000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-6",
          "shiftLabel": "បិណ្ឌទី 6",
          "date": "13-កញ្ញា-2025",
          "kasangRiel": 3815000,
          "kasangUsd": 700,
          "bangsukolRiel": 635000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 515000,
          "phnomKhsachUsd": 0,
          "radioRiel": 172000,
          "radioUsd": 0,
          "bayBattaboRiel": 100000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-7",
          "shiftLabel": "បិណ្ឌទី 7",
          "date": "14-កញ្ញា-2025",
          "kasangRiel": 1981000,
          "kasangUsd": 10,
          "bangsukolRiel": 2241000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 910000,
          "phnomKhsachUsd": 0,
          "radioRiel": 215000,
          "radioUsd": 0,
          "bayBattaboRiel": 135000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-8",
          "shiftLabel": "បិណ្ឌទី 8",
          "date": "15-កញ្ញា-2025",
          "kasangRiel": 4718000,
          "kasangUsd": 0,
          "bangsukolRiel": 2605000,
          "bangsukolUsd": 10,
          "phnomKhsachRiel": 2156000,
          "phnomKhsachUsd": 0,
          "radioRiel": 220000,
          "radioUsd": 0,
          "bayBattaboRiel": 380000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-9",
          "shiftLabel": "បិណ្ឌទី 9",
          "date": "16-កញ្ញា-2025",
          "kasangRiel": 1935000,
          "kasangUsd": 0,
          "bangsukolRiel": 1574000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 850000,
          "phnomKhsachUsd": 0,
          "radioRiel": 190000,
          "radioUsd": 0,
          "bayBattaboRiel": 100000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-10",
          "shiftLabel": "បិណ្ឌទី 10",
          "date": "17-កញ្ញា-2025",
          "kasangRiel": 3195000,
          "kasangUsd": 0,
          "bangsukolRiel": 2200000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 2575000,
          "phnomKhsachUsd": 0,
          "radioRiel": 197000,
          "radioUsd": 0,
          "bayBattaboRiel": 220000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-11",
          "shiftLabel": "បិណ្ឌទី 11",
          "date": "18-កញ្ញា-2025",
          "kasangRiel": 17303000,
          "kasangUsd": 2660,
          "bangsukolRiel": 2673500,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 4175000,
          "phnomKhsachUsd": 0,
          "radioRiel": 160000,
          "radioUsd": 0,
          "bayBattaboRiel": 380000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-12",
          "shiftLabel": "បិណ្ឌទី 12",
          "date": "19-កញ្ញា-2025",
          "kasangRiel": 1335000,
          "kasangUsd": 500,
          "bangsukolRiel": 1458000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 745000,
          "phnomKhsachUsd": 0,
          "radioRiel": 260000,
          "radioUsd": 0,
          "bayBattaboRiel": 330000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-13",
          "shiftLabel": "បិណ្ឌទី 13",
          "date": "20-កញ្ញា-2025",
          "kasangRiel": 3170000,
          "kasangUsd": 110,
          "bangsukolRiel": 1060000,
          "bangsukolUsd": 10,
          "phnomKhsachRiel": 1000000,
          "phnomKhsachUsd": 0,
          "radioRiel": 390000,
          "radioUsd": 0,
          "bayBattaboRiel": 210000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-14",
          "shiftLabel": "បិណ្ឌទី 14",
          "date": "21-កញ្ញា-2025",
          "kasangRiel": 6906000,
          "kasangUsd": 120,
          "bangsukolRiel": 2601000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 1730000,
          "phnomKhsachUsd": 10,
          "radioRiel": 122000,
          "radioUsd": 0,
          "bayBattaboRiel": 300000,
          "bayBattaboUsd": 0
        },
        {
          "id": "bela-15",
          "shiftLabel": "ថ្ងៃភ្ជុំបិណ្ឌធំ",
          "date": "22-កញ្ញា-2025",
          "kasangRiel": 8452000,
          "kasangUsd": 730,
          "bangsukolRiel": 7430000,
          "bangsukolUsd": 0,
          "phnomKhsachRiel": 6817000,
          "phnomKhsachUsd": 0,
          "radioRiel": 340000,
          "radioUsd": 0,
          "bayBattaboRiel": 803000,
          "bayBattaboUsd": 0
        }
      ],
      "comparisonRows": [
        {
          "year": "២០២៤",
          "kasangRiel": 39306000,
          "kasangUsd": 2153,
          "phnomKhsachRiel": 28243000,
          "phnomKhsachUsd": 30,
          "bangsukolRiel": 41762000,
          "bangsukolUsd": 233,
          "radioRiel": 4676500,
          "radioUsd": 0,
          "bayBattaboRiel": 4527000,
          "totalRiel": 118514500,
          "totalUsd": 2416
        },
        {
          "year": "២០២៥",
          "kasangRiel": 46936900,
          "kasangUsd": 245,
          "phnomKhsachRiel": 25810000,
          "phnomKhsachUsd": 30,
          "bangsukolRiel": 38022500,
          "bangsukolUsd": 125,
          "radioRiel": 4108000,
          "radioUsd": 10,
          "bayBattaboRiel": 3126000,
          "totalRiel": 118003400,
          "totalUsd": 400
        },
        {
          "year": "២០២៦",
          "kasangRiel": 62442000,
          "kasangUsd": 10145,
          "phnomKhsachRiel": 26322000,
          "phnomKhsachUsd": 35,
          "bangsukolRiel": 33967000,
          "bangsukolUsd": 40,
          "radioRiel": 2865500,
          "radioUsd": 0,
          "bayBattaboRiel": 3892600,
          "totalRiel": 129489100,
          "totalUsd": 10220
        }
      ],
      "leaderNote": "ក្នុងនោះបច្ច័យថ្នាក់ដឹកនាំ៖ រដ្ឋមន្ត្រីក្រសួងធម្មការ និងសាសនា ចំនួន ១១,០០០,០០០ ៛ និង ,500 • ថ្នាក់ដឹកនាំខេត្តកំពង់ចាម ចំនួន ៣,៣០០,០០០ ៛"
    },
    "cheng_meng": {
      "name": "ពិធីបុណ្យឆេងម៉េង វត្តខេមវ័ន (បឹងស្នាយ)",
      "shortTitle": "ឆេងម៉េង",
      "docMode": "finance_report",
      "dateRange": "ខែមេសា ឆ្នាំ២០២៥ និង ខែមេសា ឆ្នាំ២០២៦",
      "venue": "បរិវេណចេតិយ វត្តខេមវ័ន (បឹងស្នាយ)",
      "organizerLeader": "គណៈកម្មការ និងអាចារ្យវត្តខេមវ័ន (បឹងស្នាយ)",
      "announcementBody": "របាយការណ៍បូកសរុបចំណូលបច្ច័យកសាង និងចំណាយក្នុងរដូវបុណ្យឆេងម៉េង វត្តខេមវ័ន (បឹងស្នាយ) ប្រចាំឆ្នាំ២០២៥ និងឆ្នាំ២០២៦ (ដកស្រង់ចេញពីបញ្ជីផែនការថវិកាវត្តខែមេសា)។",
      "items": [
        {
          "id": "cm-2025-1",
          "date": "20/04/2025",
          "donorOrPayee": "ពុទ្ធបរិស័ទ និងកូនចៅក្នុងរដូវឆេងម៉េង ឆ្នាំ២០២៥ (សក្ខីបត្រលេខ ៩ & ១០)",
          "description": "ចំណូលកសាងឆេងម៉េង ឆ្នាំ២០២៥",
          "type": "income",
          "amountRiel": 11525000,
          "amountUsd": 1060
        },
        {
          "id": "cm-2026-1",
          "date": "30/04/2026",
          "donorOrPayee": "ពុទ្ធបរិស័ទ និងកូនចៅក្នុងរដូវឆេងម៉េង ឆ្នាំ២០២៦ (សក្ខីបត្រលេខ ៧)",
          "description": "ចំណូលកសាងឆេងម៉េង ឆ្នាំ២០២៦",
          "type": "income",
          "amountRiel": 13469000,
          "amountUsd": 90
        },
        {
          "id": "cm-2026-2",
          "date": "30/04/2026",
          "donorOrPayee": "គណៈកម្មការវត្តខេមវ័ន (សក្ខីបត្រលេខ ២២)",
          "description": "ចំណាយក្នុងរដូវឆេងម៉េង ឆ្នាំ២០២៦ (បានទូទាត់)",
          "type": "expense",
          "amountRiel": 1062000,
          "amountUsd": 0
        }
      ]
    },
    "khmer_new_year": {
      "name": "ពិធីបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ វត្តខេមវ័ន (បឹងស្នាយ)",
      "shortTitle": "ចូលឆ្នាំខ្មែរ",
      "docMode": "bela_all",
      "dateRange": "ថ្ងៃទី១៤-១៥-១៦ ខែមេសា ឆ្នាំ២០២៥ និង ខែមេសា ឆ្នាំ២០២៦",
      "venue": "វត្តខេមវ័ន (បឹងស្នាយ) ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "organizerLeader": "ព្រះគ្រូចៅអធិការ និងគណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ)",
      "announcementBody": "បញ្ជីបេឡាបូកសរុបប្រាក់ចំណូលបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិខ្មែរ ទាំង ៣ ផ្នែក៖ (១) បញ្ជីបេឡាកសាង (២) បញ្ជីបេឡាបង្សុកូល និង (៣) បញ្ជីបេឡារាប់បាត្រ-ភ្នំខ្សាច់ ព្រមទាំងតារាងប្រៀបធៀបកើន/ថយ។",
      "items": [
        {
          "id": "kny-1",
          "date": "១៤ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (កសាង)",
          "description": "ចូលឆ្នាំ-កសាង (ថ្ងៃទី ១)",
          "amountRiel": 1402500,
          "amountUsd": 200,
          "type": "income"
        },
        {
          "id": "kny-2",
          "date": "១៥ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (កសាង)",
          "description": "ចូលឆ្នាំ-កសាង (ថ្ងៃទី ២)",
          "amountRiel": 1970000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-3",
          "date": "១៦ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (កសាង)",
          "description": "ចូលឆ្នាំ-កសាង (ថ្ងៃទី ៣)",
          "amountRiel": 803500,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-4",
          "date": "១៤ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (បង្សុកូល)",
          "description": "ចូលឆ្នាំ-បង្សុកូល (ថ្ងៃទី ១)",
          "amountRiel": 1788000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-5",
          "date": "១៥ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (បង្សុកូល)",
          "description": "ចូលឆ្នាំ-បង្សុកូល (ថ្ងៃទី ២)",
          "amountRiel": 2228500,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-6",
          "date": "១៦ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (បង្សុកូល)",
          "description": "ចូលឆ្នាំ-បង្សុកូល (ថ្ងៃទី ៣)",
          "amountRiel": 1274000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-7",
          "date": "១៤ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (រាប់បាត្រ ភ្នំខ្សាច់)",
          "description": "ចូលឆ្នាំ-រាប់បាត្រ ភ្នំខ្សាច់ (ថ្ងៃទី ១)",
          "amountRiel": 1370000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-8",
          "date": "១៥ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (រាប់បាត្រ ភ្នំខ្សាច់)",
          "description": "ចូលឆ្នាំ-រាប់បាត្រ ភ្នំខ្សាច់ (ថ្ងៃទី ២)",
          "amountRiel": 1700000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-9",
          "date": "១៦ មេសា ២០២៥",
          "category": "បញ្ជីបេឡា (រាប់បាត្រ ភ្នំខ្សាច់)",
          "description": "ចូលឆ្នាំ-រាប់បាត្រ ភ្នំខ្សាច់ (ថ្ងៃទី ៣)",
          "amountRiel": 830000,
          "amountUsd": 0,
          "type": "income"
        },
        {
          "id": "kny-10",
          "date": "៣០ មេសា ២០២៦",
          "category": "បញ្ជីបេឡា (កសាង ២០២៦)",
          "description": "ចំណូលកសាងបុណ្យចូលឆ្នាំ ២០២៦",
          "amountRiel": 4467000,
          "amountUsd": 51,
          "type": "income"
        },
        {
          "id": "kny-11",
          "date": "៣០ មេសា ២០២៦",
          "category": "ចំណាយបុណ្យចូលឆ្នាំ ២០២៦",
          "description": "ចំណាយក្នុងរដូវបុណ្យចូលឆ្នាំ ២០២៦",
          "amountRiel": 669500,
          "amountUsd": 0,
          "type": "expense"
        }
      ],
      "comparisonRows": [
        {
          "year": "២០២៤",
          "kasangRiel": 4912000,
          "kasangUsd": 0,
          "phnomKhsachRiel": 2236000,
          "phnomKhsachUsd": 0,
          "bangsukolRiel": 6637500,
          "bangsukolUsd": 0,
          "totalRiel": 13785500,
          "totalUsd": 0
        },
        {
          "year": "២០២៥",
          "kasangRiel": 4176000,
          "kasangUsd": 200,
          "phnomKhsachRiel": 3900000,
          "phnomKhsachUsd": 0,
          "bangsukolRiel": 5290500,
          "bangsukolUsd": 0,
          "totalRiel": 13366500,
          "totalUsd": 200
        },
        {
          "year": "ថយចុះ (២៤->២៥)",
          "kasangRiel": 736000,
          "kasangUsd": 0,
          "phnomKhsachRiel": 0,
          "phnomKhsachUsd": 0,
          "bangsukolRiel": 1347000,
          "bangsukolUsd": 0,
          "totalRiel": 419000,
          "totalUsd": 0
        },
        {
          "year": "កើនឡើង (២៤->២៥)",
          "kasangRiel": 0,
          "kasangUsd": 200,
          "phnomKhsachRiel": 1664000,
          "phnomKhsachUsd": 0,
          "bangsukolRiel": 0,
          "bangsukolUsd": 0,
          "totalRiel": 0,
          "totalUsd": 200
        }
      ]
    },
    "kathin": {
      "name": "ពិធីបុណ្យកឋិនទានសាមគ្គី វត្តខេមវ័ន (បឹងស្នាយ)",
      "shortTitle": "កឋិនទាន",
      "docMode": "summary_all",
      "activeGroupKey": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៤ (២០២៦)",
      "dateRange": "ថ្ងៃទី០១-០២ ខែវិច្ឆិកា ២០២៥ និង ថ្ងៃទី១៤-១៥ ខែវិច្ឆិកា ២០២៦",
      "venue": "វត្តខេមវ័ន (បឹងស្នាយ) ក្រុងកំពង់ចាម ខេត្តកំពង់ចាម",
      "organizerLeader": "ព្រះគ្រូចៅអធិការ និងគណៈកម្មការវត្តខេមវ័ន (បឹងស្នាយ)",
      "groupsData": {
        "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៤ (២០២៦)": {
          "label": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៤ (២០២៦)",
          "title": "នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី១៤ វិច្ឆិកា ២០២៦",
          "hasQr": true,
          "donors": [
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-5",
              "name": "លោកស្រី ខ្លូតចន្ធី+គ្រុយផល្លា+ស្វាមី",
              "cashRiel": 4000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-6",
              "name": "ឧ.សិ ពៅ នាង +កូនចៅ",
              "cashRiel": 1500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-7",
              "name": "ស្រី មាច ប្រធានផ្នែករោងចក្រ",
              "cashRiel": 800000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-8",
              "name": "ព្រះចៅអធិកា​វត្តកោងទន្លេ+ពុទ្ធបរិស័ទ្ធ",
              "cashRiel": 650000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-9",
              "name": "ស្វាយ ស៊ីប៊ុណ្ណា+លោកស្រី តាំង ស៊ីតេង",
              "cashRiel": 600000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-10",
              "name": "ពេទ្យ ស៊ែ ស្រីជូ",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-11",
              "name": "កញ្ញា ហ៊ត សុជាតា",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-12",
              "name": "ឧ.សិ ឈាង ហ៊ាង + ឧ.ស ឆាយ ជិនហ៊ាត",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-13",
              "name": "បរិស័ទ្ធកោះប៉ែន",
              "cashRiel": 320000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-14",
              "name": "ក្រុមគ្រួសារ ឧ.សិ គឹម សុខុន និងកូនចៅទាំងអស់",
              "cashRiel": 320000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-15",
              "name": "ឧ.ស ផេន រស់+ឧ.សិ ហ៊ុល ចាន់នីម+ប៉ា ទៀថុង+កូនចៅ",
              "cashRiel": 310000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-16",
              "name": "ឧ.ស ហោ ចាន់បូ និង ឧ.សិ ហ៊ាប ធារី និងកូនចៅ",
              "cashRiel": 300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-17",
              "name": "ឧ.ស ឡេង ឡាក់+ឧ.សិ សុខឡៃគី",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-18",
              "name": "ឧ.សិ ប៊ិន មុំ​+កូនចៅ",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-19",
              "name": "ឧ.សិ ព្រិត អេងលុយ+កូនចៅ",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-20",
              "name": "ពុទ្ធបិស័ទនៅស្រុកដំបែរ",
              "cashRiel": 210000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-21",
              "name": "ឧ.ស  ហែម មុន្នី+ឧ.សិ ឡេង សុខខេង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-22",
              "name": "ឧ.សិ ហាក់ ហុងលី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-23",
              "name": "លោក អោម បូរ៉ា+ឧ.ស សុខខែម",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-24",
              "name": "លោក ឡាំ​ ណារិន+ហេង ម៉ាឡែណ​+កូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-25",
              "name": "ឧ.ស ស៊ិន ហុង​+​លី ស៊ីវន+ ស៊ីម សុខា+ស៊ីម ផល្លា",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-26",
              "name": "ឯកឧត្តម ផេន សុផល+លោកជំទាវ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-27",
              "name": "ឧ.ស ទឹម ភារុន+ឧ.សិ ហួង ចាន់ដែត+កូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-28",
              "name": "ក្រុមវេន១០កើត",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-29",
              "name": "ឧ.សិ ហែម សូណាត+ចាន់ សុខេង+ចាន់ សុខានី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-30",
              "name": "ឧ.សិ តាំង វ៉ាន់នី+ញាតិ+កូនចៅ",
              "cashRiel": 170000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-31",
              "name": "ឧ.ស ឈួន ឈុំ ឧ.សិ ស៊ី និងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-32",
              "name": "លោក​ យឹម លីណា+អ្នកស្រី អាំន ខន្តី+ឧ.ស ច្រឹង ណៃអេង",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-33",
              "name": "ឧ.ស ញ៉​ ឆូ+ខេម វណ្ណា+ឧ.ស សួ សុភី+ងី លីម",
              "cashRiel": 140000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-34",
              "name": "ឧ.សិ យក់ ស៊ាង+ឧ.សិ យក់ជាង",
              "cashRiel": 130000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-35",
              "name": "ឧ.សិ តូចស្រីនាង +​ម្ដាយ",
              "cashRiel": 125000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-36",
              "name": "ឧ.ស ធីម ចុល +ឧ.សិ ទូច ស្រស់+កូនចៅ",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-37",
              "name": "ឧ.សិ សំ វិសុទ្ធ លោកស្រី សំ ពិសាល",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-38",
              "name": "ឈុំ សាវឿន+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-39",
              "name": "ឧ.សិ សួរ ដាវី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-40",
              "name": "ឧ.សិ ហៃមុន្នី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-41",
              "name": "ឧ.សិ យាយ គឿន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-42",
              "name": "ឧ.សិ ឃុត ប៊ុនណាង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-43",
              "name": "ឧ.សិ ជួង តែ+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-44",
              "name": "ឧ.សិ ខៀវ ឃុនលី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-45",
              "name": "យាយ នាង​ +យាយ ស៊ឹម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-46",
              "name": "ឧ.សិ ពាំន ហាច +ស្វាមី​និង កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-47",
              "name": "ឧ.សិ លីប៊ុន ឡាំយ+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-48",
              "name": "ឧ.ស យន់ យូឡៃ+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-49",
              "name": "ឧ.សិ ឌុច ស៊ីវ៉ាង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-50",
              "name": "ហេង ទូច",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-51",
              "name": "ឧ.សិ នូ សុគន្ធ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-52",
              "name": "រ៉ា ពេជ្យ+លីសុទា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-53",
              "name": "លោក ឡុង ស៊ីថា​+លោកស្រី ម៉ាក់លីម៉",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-54",
              "name": "ឧ.សិ​ហេង ឆៃលីម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-55",
              "name": "វ៉ា វណ្ណាំ+នាង ហ៊ាង",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-56",
              "name": "លោក ច័ន្ទ ប៊ុន្នី + ភរិយា",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-57",
              "name": "ឃី ហោ + ឧ.សិ យឹម គឹមលាន",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-58",
              "name": "ឧ.ស ថូ​សា រឹម+ស្វាមី",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-59",
              "name": "ផាន់ ថន",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-60",
              "name": "ឧ.សិ ម៉ៅម៉េងហឿង +ឃុនម៉ានី",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-61",
              "name": "ឧ.ស ម៉ៃ រ៉េន+ឧ.សិ ងូន ឈីម",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-62",
              "name": "ភិក្ខុ ហេង ពិសិទ្ធ",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-63",
              "name": "លោកស្រី ស៊ាន ស្រីល័ក្ខណ៍ កញ្ញា ងួន ថារ៉ាត់",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-64",
              "name": "ឧ.សិ អ៊ីម ប៉ាច+កូនចៅ+បច្ច័យបួន",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-65",
              "name": "យី អ៊ាង",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-66",
              "name": "គឹម សុភាព+ប្អូន",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-67",
              "name": "ឧ.សិ ឆុំ ស៊ីណាត+កូនចៅ",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-68",
              "name": "យាយ អេន",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-69",
              "name": "អ៊ីយឿន+សំណាង",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-70",
              "name": "លោក សេង វណ្ណៈរិទ្ធ និងភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-71",
              "name": "លោកថា ប៊ុន្នី ឧ.សិ សែម សារ៉េត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-72",
              "name": "លោកទៀង វ៉ានី និងលោកស្រី សំ សោភា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-73",
              "name": "ណាង ហ្គេក គួង+ឃិន ឆេងលាភ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-74",
              "name": "យាយ ផុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-75",
              "name": "ឧ.សិ ជួន​សម្បត្តិ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-76",
              "name": "ស៊ាង ឡាំងហ៊ាង +កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-77",
              "name": "ហាក់ ហួង + នង ហេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-78",
              "name": "ឡេង សុផល+ ហាក់ ស្រីតូច",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-79",
              "name": "ឧ.ស សែត​ផេង+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-80",
              "name": "លោក សុន សម្បត្តិ+ ឡេង ចាន់ធី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-81",
              "name": "ចាន់ សុធាវី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-82",
              "name": "ឧ.ស ម៉ារីណា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-83",
              "name": "ហី ម៉េង+ភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-84",
              "name": "ពេញ​ ហែន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-85",
              "name": "តា អន +យាយកាក់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-86",
              "name": "ឧ.សិ ឡេង លីហ៊ាង+ស្វាមី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-87",
              "name": "ឧ.សិ នួន ម៉េងលី+ឧ.សិកា យ៉ន សុថារី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-88",
              "name": "ឧ.សិ ទួន ស៊ីណា +កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-89",
              "name": "ឃី វណ្ណា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-90",
              "name": "ហេង ឈុនន លក់ធុងបាស់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-91",
              "name": "ឧ.ស កុក សុខ(កំពង់រាប)",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-92",
              "name": "ឈីវ រីម+ឡាំង អេង+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-93",
              "name": "ង៉ោក ចរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-94",
              "name": "ទាយិកា​ ម៉ិញអឿន+ពេញស៊ីនួន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-95",
              "name": "ឧ.សិ លីប៉ូលីន+នាង សុខខេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-96",
              "name": "ទាយិកា​ នាង សុផាន + នាង សុឃឿន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-97",
              "name": "សប្បូរជន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-98",
              "name": "ឧ.ស វា យន់ +ឧ.សិ ពានមុំ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-99",
              "name": "អ្នកគ្រូ​ ប្រាក់ចំរើន+ស្វាមី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-100",
              "name": "ឧ.សិ ស៊ាង ផល្លា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-101",
              "name": "លោក អ៊ាម លី + ផួងហួរ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-102",
              "name": "សេង សាម៉ុល+ស្វាមី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-103",
              "name": "ជាសុខ ចំរើន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-104",
              "name": "ឧ.សិ ​ កាន់ ចាន់ថន+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-105",
              "name": "ឌុច សុខដា+សុន រ៉ាម៉ន+សុន សុវណ្ណបូពេជ្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-106",
              "name": "ឧ.សិ នួន សំបូរ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-107",
              "name": "លោក រស់ សុភាំ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-108",
              "name": "ទាយិកា ហេង បូផល+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-109",
              "name": "ទាយិកា ហេងរ៉ានី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-110",
              "name": "ឧ.សិ ហ៊ាង ចំរើន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-111",
              "name": "លោក នាថ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-112",
              "name": "ប៊ុន នាង ជំនួយកាឯកឧត្ត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-113",
              "name": "លោក នរិទ្ធ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-114",
              "name": "លោកយាយ ញ៉",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-115",
              "name": "តាបូ+យាយយូន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-116",
              "name": "តាអឿន យាយរ៉េត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-117",
              "name": "ស៊ឹម ស្រ៊ុន + ភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-118",
              "name": "ឧ.ស ឈីន សំបូ+ឧ.សិ ឃាង ស៊ីផូ+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-119",
              "name": "ជួប វណ្ណារី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-120",
              "name": "យាយ ផល",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-121",
              "name": "ឧ.សិ ជា ចាន់ថន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-122",
              "name": "ហោ ស៊ីនួន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-123",
              "name": "ស៊ន គឹមវ៉ា+ភរិយា+កូន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-124",
              "name": "លោក ម៉ក់ នាង និហលោកស្រី លី វួចលាង",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-125",
              "name": "ជ្រុនស្រី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-126",
              "name": "ឧ.សិ រ៉ូវ គឹមហាត់+ ឧសិ ស៊ន់ គឹមស្រ៊ីម",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-127",
              "name": "ឧ.សិ ច្រិង វ៉ាន់ថង",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-128",
              "name": "ឧ.សិ​ វ៉ន សុផល",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-129",
              "name": "ខៀវ អ៊ីម",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-130",
              "name": "ថាន់ សារ៉ុន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-131",
              "name": "ឧ.សិ យ៉ែម ចំរើន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-132",
              "name": "លោកមាន សុខឃីម + ឧ.ស សុខ ចាន់ថា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-133",
              "name": "ឧ.សិ រ៉េន ចន្ធូ+ ឧ.សិ ទូច ចន្ថា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-134",
              "name": "យាយ ហ៊ុច",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-135",
              "name": "តា ប៉ិត​ យាយ ញ៉េប",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-136",
              "name": "ញ៉ាន ផានី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-137",
              "name": "នូវ ភី",
              "cashRiel": 35000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-138",
              "name": "ឧ.សិ ចាប ចាន់ថា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-139",
              "name": "អ៊ាង គឹមយូ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-140",
              "name": "គង់ ណារី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-141",
              "name": "យាយ រីម",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-142",
              "name": "អ្នកគ្រូ យិប ស្រី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-143",
              "name": "យាយ ភាង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-144",
              "name": "ឯក ចាន់ ថន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-145",
              "name": "គង់ ណាវី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-146",
              "name": "ឆន ពុទ្ធា សុខ ខាន់ធី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-147",
              "name": "ធឿន ឡង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-148",
              "name": "ដឹប សាវីនណា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-149",
              "name": "ឧ.សិ ឃឿន ពៅ ណាវី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-150",
              "name": "ឧ.សិ ឡាក់ ហ៊ាង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-151",
              "name": "ឧ.សិ នេតនី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-152",
              "name": "ឧ.សិ លាវ គឹមស្រ៊ាង +កូនចៅ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-153",
              "name": "ឧ.សិ តា ហុង គឹមយ៉េក",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-154",
              "name": "យា វិន+ឧ.សិ ឃាង ស៊ីផាត",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-155",
              "name": "ឧ.សិ ច្រិប",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-156",
              "name": "សន សាយ+ភរិយា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-157",
              "name": "សុខ ណាត",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-158",
              "name": "លីម គង់អ៊ាវ+ភរិយាយ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-159",
              "name": "យាយ ឆេង លន់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-160",
              "name": "លោក កែម ប៊ុនលី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-161",
              "name": "ពូអា ចែហុច",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-162",
              "name": "ពូថូយ + ភរិយា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-163",
              "name": "ថូ ម៉ាឌី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-164",
              "name": "វណ្ណ ស៊ីថន ឧត្តម",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-165",
              "name": "ឧ.ស លាង ហូ + យាយសម្បត្តិ",
              "cashRiel": 25000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-166",
              "name": "ឧ.ស ឈុន ឧ.សិ គីម ហេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-167",
              "name": "ឧ.សិ ចាន់ ឆុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-168",
              "name": "ឧ.ស អ៊ូ នៃសេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-169",
              "name": "យាយ ម៉ៅ​ ក្នុងវត្ត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-170",
              "name": "ឧ។សិ ហ៊ុន ប៊ុនលាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-171",
              "name": "យាយ ហាន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-172",
              "name": "ឧ.សិ ហង ទិម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-173",
              "name": "ឧ.សិ ពាំ ឆេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-174",
              "name": "យាយ នាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-175",
              "name": "សាញ់ ចាន់នូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-176",
              "name": "ហេង កែវ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-177",
              "name": "ទូច ភៀង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-178",
              "name": "លោក ភី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-179",
              "name": "មុក វណ្ណា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-180",
              "name": "ឧ.សិ សួន ពៅ+ស៊ីមសួន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-181",
              "name": "មួក ចាន់ថន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-182",
              "name": "ឧ.សិ ម៉ិច អឿន+ពេញ ស៊ីនួន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-183",
              "name": "ឧ.សិ ទិត្យ ថាមភី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-184",
              "name": "ឧ.សិ ថុង សារុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-185",
              "name": "ឧ.សិ ទិន វន្ថា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-186",
              "name": "ស្រ៊ុន សុខចាន់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-187",
              "name": "ឧ.សិ អ៊ុង វឌ្ឍនា +ម៉ៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-188",
              "name": "ឧ.សិ លី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-189",
              "name": "អុំ ខេត +កូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-190",
              "name": "យាយ យួន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-191",
              "name": "រឿន សូផាច + វ៉ៅ ស្រីមុំ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-192",
              "name": "ឧ.សិ ហ៊ី ធាវី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-193",
              "name": "តា​ ពេជ្រ ផន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-194",
              "name": "អ៊ី នួន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-195",
              "name": "ឧ.សិ ហេង ភាព",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-196",
              "name": "ឧ.សិ ទូច អ៊ាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-197",
              "name": "តា វ៉ាន់ យាយឡេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-198",
              "name": "តាម៉ាង យាយវេត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-199",
              "name": "មាឃ ស៊ាងហួ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-200",
              "name": "យាយ ស្រី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-201",
              "name": "ធន់ សុភាព",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-202",
              "name": "យិន សាវុធ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-203",
              "name": "ឡា មី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-204",
              "name": "ឧ.សិ ម់ៅ សាអែម",
              "cashRiel": 13000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-205",
              "name": "អេង ហ៊ាន់",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-206",
              "name": "អៀម ឡន",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-207",
              "name": "ផល្លី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-208",
              "name": "ឈួន ណារី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-209",
              "name": "ថាន់ សុខភាភ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-210",
              "name": "យាយ នួន សំពូ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-211",
              "name": "សេង ស្រីរ័ត្ន",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-212",
              "name": "យាយ ហឹម",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-213",
              "name": "នាយិកា កែវ ឧស្សាហ៏",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-214",
              "name": "ឈីន ណារុំ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-215",
              "name": "ឧ.ស ទួន វ៉ាត និងទាយិកា និងបុត្រ",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-216",
              "name": "ឧ.ស​គីម គឹមអ៊ាង និងឧ.សិ សំ សីលា និងបុត្រ",
              "cashRiel": 0,
              "cashUsd": 20,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-217",
              "name": "លោកគ្រូ ប៉ុន ចាន់អុន",
              "cashRiel": 0,
              "cashUsd": 0,
              "qrRiel": 40000,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-218",
              "name": "សប្បុរស",
              "cashRiel": 0,
              "cashUsd": 20,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-219",
              "name": "ឧ.ស ហេ ជិនថេង ឧ.សិ អ៊ា សុខុម ព្រមទាំងកូនចៅ",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យថ្ងៃទី១៤-220",
              "name": "សប្បុរសជន",
              "cashRiel": 21498000,
              "cashUsd": 140,
              "qrRiel": 40000,
              "qrUsd": 0,
              "note": ""
            }
          ]
        },
        "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥ (២០២៦)": {
          "label": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥ (២០២៦)",
          "title": "នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី១៥ វិច្ឆិកា ២០២៦",
          "hasQr": true,
          "donors": [
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-5",
              "name": "លោកយាយ រុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-6",
              "name": "លោកអ៊ឹង គាហ៊ុយ និងភរិយា+ឡាង សុខលាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-7",
              "name": "តាគាន យាយអ៊ុន និងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-8",
              "name": "ឧ.ស​ទឹម ផែង +ឧ.សិ វ៉ុន អំ និងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-9",
              "name": "ឧ.សិ ហាស់ ថុល",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-10",
              "name": "ឧ.សិ អ៊ុំ សាឡឹក និងកូនចៅ",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-11",
              "name": "លោកស្រី ឃាង ស៊ីផាន ចៅសង្កាត់សំបួរមាស",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-12",
              "name": "ឧ.សិ ស៊ឹម ម៉ៅ",
              "cashRiel": 0,
              "cashUsd": 10,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-13",
              "name": "ឧ.សិ ប៉ែន អេន និងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-14",
              "name": "ឧ.សិ រីម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-15",
              "name": "ស្រុន សុតន្ធវត្តី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-16",
              "name": "ឡៅ សុខុម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-17",
              "name": "លោក សសារ៉ា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-18",
              "name": "ឧ.ស គូ ត្រៃ នឹង ឧ.សិ​ ឈឹម វួចឃេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-19",
              "name": "អៀម​​ វណ្ណី នឹងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-20",
              "name": "ទាយិកា  ស្រឿន ម៉េងសា នឹង​ ទយក ហុន ស៊ីម៉េង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-21",
              "name": "លោក អាចារ្យ ហេង នឹងភរីយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-22",
              "name": "លោក ឆឹម វ៉េ អ្នកស្រី សុខ ស៊ី ណាត",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-23",
              "name": "តាសេន យាយថេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-24",
              "name": "ឧបាសិកា ហោ សុភារី",
              "cashRiel": 140000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-25",
              "name": "លោក រស់ សុខុម អ្នកស្រី អ៊ុត សំអាំត",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-26",
              "name": "ចេង សុធានី នឹង ស្រុន ប៊ុនធឿន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-27",
              "name": "យាយបូ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-28",
              "name": "ឧ.ស ឈាង លឹមហួន",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-29",
              "name": "សាលាបញ្ញាសាស្ត្រអន្តរជាតិ",
              "cashRiel": 2068400,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-30",
              "name": "កូនចៅឧ.សិ វង កេត",
              "cashRiel": 4000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-31",
              "name": "អាចារ្យគួង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-32",
              "name": "ស៊ីចាន់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-33",
              "name": "ស្វាយ ស៊ីប៊ុណ្ណា និងតាំង ស៊ីតេង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-34",
              "name": "ស្រីមុំ+ឆៃលាង",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-35",
              "name": "យាយរុំ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-36",
              "name": "លោក ប៉ូ នឿន លោកស្រីដន ផល្លា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-37",
              "name": "ធីម យាយថេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-38",
              "name": "យាយ អ៊ន់",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-39",
              "name": "ជុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-40",
              "name": "ស្វាយ វ៉ាន់នី និងភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-41",
              "name": "យាយទាង​គ្រូឈុំ",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-42",
              "name": "តាស៊ុយ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-43",
              "name": "តាខុន យាយយក់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-44",
              "name": "ឧ.សិ ម៉ុន សំណាង និងកូនចៅ",
              "cashRiel": 135000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-45",
              "name": "ឧ.សិ គាន ហ៊ូន",
              "cashRiel": 300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-46",
              "name": "ឧ.សិ រាម សាយឿន",
              "cashRiel": 110000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-47",
              "name": "ឧ.សិ គ្រុយ លាងស៊ីម",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-48",
              "name": "អេង ស្រិម៉ី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-49",
              "name": "ឧ.សិ ប៉ោ ឆេងអាន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-50",
              "name": "យូ តាំងគីម និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-51",
              "name": "ឧ.ស ញូង ចំរើន ឧ.សិ គូ សុខ និងកូនចៅ",
              "cashRiel": 1200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-52",
              "name": "ចក់ ចន្ធី ភរិយា និងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-53",
              "name": "សប្បុរសជន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-54",
              "name": "លោកម៉ែន វណ្ណា លោកស្រី ឡុង សេរីរ័ត្ន និងកូនៗ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-55",
              "name": "ទាយិកា ពឿន សារ៉េត",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-56",
              "name": "ឧ.សិ យក់ លន់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-57",
              "name": "ឧ.សិ ទូច ណារ៉ុង និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-58",
              "name": "ឧ.ស ហឿន កុសល និងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-59",
              "name": "ឧ.សិ ចាប ភក្តី ចិន្តា",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-60",
              "name": "ឧ.សិ លីម ឃាង",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-61",
              "name": "ឧ.សិ ស៊ាង គឹមឆាយ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-62",
              "name": "ឧ.សិ ហង្ស​ប៊ុនផល",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-63",
              "name": "ឧ.សិ ចាប បញ្ញា",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-64",
              "name": "ឧ.សិ ថៃ សម្ភស្ស",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-65",
              "name": "បរិស័ទខេត្តតាកែវ",
              "cashRiel": 800000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-66",
              "name": "លោកស្រី លឿង ថាវី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-67",
              "name": "អ្នកស្រី ថន ចាន់ថុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-68",
              "name": "ឧ.សិ ហុង ណារីន",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-69",
              "name": "វត្តបទុមរតនៈតាមាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-70",
              "name": "លោក គ្រុយ សាន",
              "cashRiel": 0,
              "cashUsd": 0,
              "qrRiel": 50000,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-71",
              "name": "កូនចៅឧ.សិ វង កេត",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-72",
              "name": "ឧ.សិ ម៉ៅ ឆេងទៀង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-73",
              "name": "ឧ.ស ហេ ជិនថេង ឧ.សិ​អ៊ា សុខុម",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-74",
              "name": "កូនចៅឧ.ស ស៊ុក ស៊ុន ឧ.សិ​ជៃ ស៊ីន (ពិតាន)",
              "cashRiel": 0,
              "cashUsd": 600,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-75",
              "name": "កូនចៅឧ.ស ស៊ុក ស៊ុន ឧ.សិ​ជៃ ស៊ីន (ចង្ហាន់)",
              "cashRiel": 0,
              "cashUsd": 500,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-76",
              "name": "ឧ.សិ អ៊ឹង​ ផេងស៊ីម ឯក. គីម សួរភិរុណ លោកជំទាវ ឱក លីនី",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-77",
              "name": "ឧ.សិ អ៊ឹង​ ផេងស៊ីម ឯក. គីម សួរភិរុណ លោកជំទាវ ឱក លីនី(កសាង)",
              "cashRiel": 0,
              "cashUsd": 500,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-78",
              "name": "ឧ.សិ ឈួន ស៊ីហាន និងកូនចៅ(ពិតាន)",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-79",
              "name": "ឧ.ស សួង ថុល ឧ.សិ កែវ សុផល និងកូនចៅ(ពិតាន)",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-80",
              "name": "យាយ មុំ(ពិតាន)",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-81",
              "name": "ឧ.សិ វ៉ាន់ ចាន់ធឿន(ពិតាន)",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-82",
              "name": "លោកជំទាវ លន់ សុម៉ានី(ពិតាន)",
              "cashRiel": 0,
              "cashUsd": 120,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-83",
              "name": "ឧ.សិ ហេង ថាវី និងស្វាមី ព្រមទាំងបុត្រ(ពិតាន)",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-84",
              "name": "ឧ.សិ ហេង ដាលី(ពិតាន)",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-85",
              "name": "ឧ.សិ សន សំបូរ(ពិតាន)",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-86",
              "name": "បច្ច័យផ្កាប្រាក់",
              "cashRiel": 921000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-87",
              "name": "ក្រុមវេន២កើត",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "កន្លែងទទួលបច្ច័យ ថ្ងៃទី១៥-88",
              "name": "សប្បុរសជន",
              "cashRiel": 17099400,
              "cashUsd": 1830,
              "qrRiel": 50000,
              "qrUsd": 0,
              "note": ""
            }
          ]
        },
        "តាមរយៈលោកគ្រូធំ ថ្ងៃទី១៤-១៥ (២០២៦)": {
          "label": "តាមរយៈលោកគ្រូធំ ថ្ងៃទី១៤-១៥ (២០២៦)",
          "title": "នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី១៤-១៥ វិច្ឆិកា ២០២៦(តាមរយៈលោកគ្រូ)",
          "hasQr": true,
          "donors": [
            {
              "id": "តាមរយៈលោកគ្រូ១៤-5",
              "name": "ឯកឧត្តម ខែក​ សំអុន លោកជំទាវ ស៊ី វណ្ណថា ព្រមទាំងកូនចៅ",
              "cashRiel": 1500000,
              "cashUsd": 200,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-6",
              "name": "លោក ហោ សុខឈី+ភរិយា",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-7",
              "name": "ឯក. លន់ លឹមថៃ និងលោកជំទាវ ស្រ៊ុន ណាង",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-8",
              "name": "ឧ.ស ហាក់ គឹមជ្រុន ឧ.សិ សូរ តាំងសុទ្ធ ព្រមទាំងកូនចៅ",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-9",
              "name": "កូនចៅ ឧបាសក​ស៊ុក ស៊ុន ឧ.សិ ជៃ ស៊ីន (ចូលចង្ហាន់ និងបបរទទួលភ្ញៀវ)",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-10",
              "name": "ក្រុមទេវធីតា",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-11",
              "name": "ព្រះគ្រូចៅអធិការវត្តបទុមរតនៈដីដុះ",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-12",
              "name": "ព្រះគ្រូចៅអធិការវត្តសុទស្សនារាម ជ្រោយថ្ម",
              "cashRiel": 610000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-13",
              "name": "ឧ.សិ គ្រុយ លាងជុន និងកូនបូរ៉េន ព្រមទាំងចៅ",
              "cashRiel": 510000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-14",
              "name": "ឧ.សិ ងិន ផល្លា និងស្វាមី ព្រមទាំងបុត្រ+ឧ.សិ ងិន ថាវី និងស្វាមីព្រមទាំងបុត្រ",
              "cashRiel": 500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-15",
              "name": "ឧ.សិ គ្រុយ លាងស៊ីម និងកូន គ្រុយ វិសិទ្ធ និងភរិយា",
              "cashRiel": 500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-16",
              "name": "ទាយក គ្រុយសាយ និងភរិយា សាមន ម៉ានិល ព្រមទាំងបុត្រ និងឧ.សិ សារុំ និងកូនចៅ",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-17",
              "name": "ទាយក សោម ផល្លា និងទាយិកា ម៉េង កល្យាណ",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-18",
              "name": "ឧ.ស គិត តាំងអេង នឹង​ឧ.ស ព្រៅ ភាង​​ ព្រមទាំងកូនចៅ",
              "cashRiel": 300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-19",
              "name": "លោក យឹម​អូន និងភរិយា",
              "cashRiel": 300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-20",
              "name": "ឧ.ស ឯក​សម្បត្តិ ឧ.សិ​លី ប៊ុន ថា និងកូនចៅ(ពិតាន១)",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-21",
              "name": "ឧ.សិ គឹម មុំ+កូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-22",
              "name": "ឧ.សិ អោ ជាលី​ + ឧ.សិ ចេង តាំងលាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-23",
              "name": "ឧ.សិ វារិន និងស្វាមី ម៉េង ទ្រី និងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-24",
              "name": "ទាយិកា សោម ផល្លីន និងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-25",
              "name": "សាលាបញ្ញាសាស្ត្រ អន្តរជាតិ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-26",
              "name": "ឧ.ស​​ស៊ាន គង់(ចូលបបរ)",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-27",
              "name": "ជំទាវ ស្រី គឹម ឆយ+ញាតិព្រះធម៏",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-28",
              "name": "ឧ.សិ ណៃ សេង និងកូន ប៉ាល់​ចាន់ធី និងកូន ប៉ាល់ ចាន់ថុល",
              "cashRiel": 140000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-29",
              "name": "ឧ.ស តែ ប៉ោ ខាង ព្រមទាំងគ្រួសារ",
              "cashRiel": 125000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-30",
              "name": "ឧ.ស​តែ ស៊ូ យិន ព្រមទាំងគ្រួសារ",
              "cashRiel": 125000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-31",
              "name": "ពុទ្ធបរិស័ទ្ធចូលកឋិន១ថ្ងៃសិល",
              "cashRiel": 110000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-32",
              "name": "លោកស៊ាង ឡុង​ នឹង ភរិយា​",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-33",
              "name": "ឧ.សិ បុត្រ គឹមហាក់+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-34",
              "name": "ឧ.សិ ស៊ាម ផេង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-35",
              "name": "ឧ.សិ ឃន ស៊ីថាច+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-36",
              "name": "ឧ.សិ ជាវ ស៊ីយាន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-37",
              "name": "លោកស្រី អ៊ុកផល្លា​+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-38",
              "name": "លោក សឿ សារ៉ាខាន់+លោកស្រី ប៉ាយ សុភី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-39",
              "name": "លោក​ តុលធឿន+អ្នកស្រី ហេង ចិន្តា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-40",
              "name": "ឧ.សិ សោម ស៊ីន និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-41",
              "name": "លោក សួន​សម្បត្តិ និងភរិយា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-42",
              "name": "យាយ ស្រាំង ស្រឿន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-43",
              "name": "លោក ឡេង សុផល លោកស្រី ហាក់​ស្រីតូច និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-44",
              "name": "ឧ.សិ គ្រុយ ចាន់នី ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-45",
              "name": "ឧ.សិ ក្រុយ វាសនា ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-46",
              "name": "ទាយក គ្រុយ ជូហុង និងភរិយា អ៊ឹង​ស៊ុយហ្គេចព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-47",
              "name": "ទាយក​គ្រុយ ភិរក្សនិងភរិយា ឃីវ ចន្ទសុខន ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-48",
              "name": "ឧ.សិ គាវ ហ៊ូន ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-49",
              "name": "លោកស្រី​ឈីវ ចន្ទសុខា ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-50",
              "name": "ទាយិកា​សោម មុំ និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-51",
              "name": "ឧ.ស សូ ណាត ឧ.សិ អ៊ឹង​ឆៃ ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-52",
              "name": "ឧ.ស​ស៊ាង ហាក់ ឧ.សិ អ៊ាង ឆេង និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-53",
              "name": "ឧ.សិ ឆាត+កូនចៅ",
              "cashRiel": 90000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-54",
              "name": "លោកអ៊ឹង ទូរ៉េត+ភរិយា",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-55",
              "name": "លោក លី ប៊ុនស៊ាន់ + ហ៊ាន ស៊ាងហួយ",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-56",
              "name": "ឧ.សិ​ យិន យាប រ៉ាទី ព្រមទាំងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-57",
              "name": "លោកស្រី អ៊ន់ តាំងអូន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-58",
              "name": "ឧ.ស ឧ.សិ គឹមឧក +ឈាង​ឡេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-59",
              "name": "លោក ម៉ូវ ធីម+ លោក ស្រី កី វិទូ +កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-60",
              "name": "ឧ.សិ ពិនស្រី+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-61",
              "name": "ឧ.សិ តួន ឈាន+ឧ.សិ ជុំ សុភ័ណ្ឌ+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-62",
              "name": "ឧ.សិ ឃិន ស៊ាត +កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-63",
              "name": "លោក ញ៉ូ​ សុង + លោកស្រី វ៉ា ធី ធាវី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-64",
              "name": "ច្រាន់ គ្រុយ លី លាងស៊ីម និងកូន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-65",
              "name": "ឧ.សិ​ហួរ​យឹង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-66",
              "name": "លោក ឡាច គង់សៅ និងភរិយា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-67",
              "name": "ឧ.សិ កាន់ សំអាង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-68",
              "name": "ឧ.សិ អុង សារ៉ា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-69",
              "name": "លោកស្រី ស៊ា គឹមសាយ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-70",
              "name": "ជួង ចិន្តា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-71",
              "name": "យាយ ឌី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-72",
              "name": "ឧ.សិ ជួប នាត",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-73",
              "name": "ឧ.សិ អ៊ុក សារីន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-74",
              "name": "ឧ.សិ អ៊ឹម ស៊ីណេត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-75",
              "name": "លោក លាង វ៉ាន់ថា​+ឧ.សិ  ហ៊ៅ ចំណាន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-76",
              "name": "លោក អេង ស្រ៊ាង +លោកស្រី​ ​ហ៊ៅ ចេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-77",
              "name": "លោកស្រី ង៉េង ស៊ីម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-78",
              "name": "លោក ឃឹម សុវណ្ណនី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-79",
              "name": "លោកស្រី ពាង គីមស្រ៊ាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-80",
              "name": "ទាឃុ កាណយ ណៃ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-81",
              "name": "កឋិន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-82",
              "name": "តាខា ចាន់នី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-83",
              "name": "ចែ លាន់អេញ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-84",
              "name": "អ៊ី មុំ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-85",
              "name": "អាយ ចាន់ណេត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-86",
              "name": "អារី ភូមិទី៣ សង្កាត់វាលវង់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-87",
              "name": "ធុន គឹមលីន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-88",
              "name": "សារ៉េន រមណី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-89",
              "name": "ណៃ ហន ព្រមទាំងបុត្រ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-90",
              "name": "ស៊ា សុខទាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-91",
              "name": "ឧ.ស ម៉េង ហួរ និងភរិយា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-92",
              "name": "លោក ហាក់ ហួង+ អ្នកស្រី នង ហេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-93",
              "name": "ឧ.ស​នួន នៀ និងភរិយា គង់​ស៊ីថា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-94",
              "name": "គឹម ឡេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-95",
              "name": "ណោ សុន្ទរី+កូន",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-96",
              "name": "លោកស្រី ហោ ម៉ាឡា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-97",
              "name": "លោក សាន់នតេង សាន​+ភរិយា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-98",
              "name": "ឧក វន្នី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-99",
              "name": "ឧ.សិ យុទ្ធ​យាយជីនៅវត្ត",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-100",
              "name": "រិន ចាន់ធី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-101",
              "name": "គុក ចិន្តា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-102",
              "name": "ឆី ឌីណា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-103",
              "name": "ម៉ៅ ណា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-104",
              "name": "ឃាង សុខុម",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-105",
              "name": "ឡាយ អេង",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-106",
              "name": "យាយ ហុងសៀន",
              "cashRiel": 6000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-107",
              "name": "ធឿន ចាន់វ៉ា+ភរិយា",
              "cashRiel": 5000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-108",
              "name": "ងួន រ៉ានី",
              "cashRiel": 5000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-109",
              "name": "ហេងលី អរឌី",
              "cashRiel": 4500,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-110",
              "name": "Liza",
              "cashRiel": 3500,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-111",
              "name": "ម៉ាប់ ចាន់ណាក់",
              "cashRiel": 5000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "តាមរយៈលោកគ្រូ១៤-112",
              "name": "សប្បុរសជន",
              "cashRiel": 13754000,
              "cashUsd": 450,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            }
          ]
        },
        "បរិយាយថ្ងៃទី១ (២០២៥)": {
          "label": "បរិយាយថ្ងៃទី១ (២០២៥)",
          "title": "នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី០១ វិច្ឆិកា ២០២៥",
          "hasQr": false,
          "donors": [
            {
              "id": "បរិយាយថ្ងៃទី១-5",
              "name": "មហាឧ.សិ លុយ គន្ធី",
              "cashRiel": 2100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-6",
              "name": "ឯកឧត្តម ចាយ បូរិន នឹង លោក ជំទាវ",
              "cashRiel": 2000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-7",
              "name": "ឧ.សិ លុយហាប់+ឈឿន ថាវ",
              "cashRiel": 0,
              "cashUsd": 200,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-8",
              "name": "ប៉ោ សេងអៀតព្រមទាំងកូនចៅ",
              "cashRiel": 0,
              "cashUsd": 150,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-9",
              "name": "លោកជំទាវ ស ហេង ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-10",
              "name": "ហ៊ាង សុវណ្ណ",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-11",
              "name": "តាំង ស៊ាមឆេង",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-12",
              "name": "ឯកត្តម លន់ លឹមថៃ+លោក ជំទាវ ស្រ៊ុន ណាង",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-13",
              "name": "ឧ.សិ ខឹង ធូ ក្រុមគ្រួសារ",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-14",
              "name": "លោកឈុន លីពេជ្រ លោកស្រីប្រាក់ម៉ារីដា",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-15",
              "name": "លោកស្រីប្រាក់ ម៉ាលីន",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-16",
              "name": "អ៊ិត សូរីយ៉ា+ប៉ែន សួគា",
              "cashRiel": 0,
              "cashUsd": 50,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-17",
              "name": "លោក អ៊ិត ចក់+យ៉េន ណាក់",
              "cashRiel": 0,
              "cashUsd": 30,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-18",
              "name": "ឧ.សិ តុប​ យ៉យ",
              "cashRiel": 0,
              "cashUsd": 10,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-19",
              "name": "ឧ.សិ ហ៊ុន ប៉ុនហេង",
              "cashRiel": 0,
              "cashUsd": 10,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-20",
              "name": "សួ វន្នី",
              "cashRiel": 0,
              "cashUsd": 10,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-21",
              "name": "ឡេង អូន និងភរិយា",
              "cashRiel": 0,
              "cashUsd": 10,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-22",
              "name": "សប្បុរស",
              "cashRiel": 1800000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-23",
              "name": "យាយ អូម៊ុនហ៊ាង",
              "cashRiel": 1300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-24",
              "name": "សាលាញ្ញាសាស្រ្ត",
              "cashRiel": 1200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-25",
              "name": "គណះ អាជីវករ ផ្សារបឹងកុក",
              "cashRiel": 1100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-26",
              "name": "ឧ.សិ ពៅ នាង ព្រមទាំងបុត្រ",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-27",
              "name": "លោក ម៉ក់អូន + លោកស្រី គង់ លាងហ៊ាន",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-28",
              "name": "ពុទ្ធបរិស័ទ វត្តដំណាក់ព្រីង",
              "cashRiel": 660000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-29",
              "name": "ពុទ្ធបរិស័ទ វត្តកោងទន្លេ ខេត្តព្រៃវែង",
              "cashRiel": 610000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-30",
              "name": "លោកស្វាយ ស៊ីប៊ុណ្ណា នឹង តាំង ស៊ីតេង+ឆៃ ម៉ាណែត+ឆៃ ចន្ទ មុន្នី",
              "cashRiel": 600000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-31",
              "name": "សប្បុរស",
              "cashRiel": 510000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-32",
              "name": "ឧ.ស​ស៊ាង សឿន ឧ.សិ ស្រ៊ី កល្យាណ",
              "cashRiel": 500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-33",
              "name": "ញាតិញោម ក្រុងសួង",
              "cashRiel": 500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-34",
              "name": "ឈៀវ គឹមអាន",
              "cashRiel": 450000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-35",
              "name": "ឧ.សិ ឈាង ហេង ឧ.ស ឆាយ ជិនហ៊ត",
              "cashRiel": 450000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-36",
              "name": "សង្កាត់ សំបួរមាស",
              "cashRiel": 450000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-37",
              "name": "ឧបាសិកា សុខ ស៊ីណាត+ស្វាមី+បុត្រ",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-38",
              "name": "សប្បុរស",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-39",
              "name": "លោក ហាក់ ណាវី នឹង លោក ស្រី ម៉េង សុខខន",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-40",
              "name": "ធីម អូន",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-41",
              "name": "ឧ.សិ ពា អ៊ីន+ស្វាមី+ឧ.ស ស្រេង ប្រសើរ+ ឧ.សិ ស្រីទូច+ស្វាមី",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-42",
              "name": "ពុទ្ធបរិស័ទ្ធសាលាសន្សំបុណ្យក្រុងសួង",
              "cashRiel": 380000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-43",
              "name": "ឧ.សិ ឡុង ឆៃអ៊ី និងស្វាមី ឧ.សិ ស្រ៊ី ទូច+ស្វាមី\nឧ.សិ​ ឡុងមុំ+ស្វាមី ឧ.សិ គ្រុយ សារ៉ាត+ស្វាមី\nឧ.សិ ស៊ីម ហន+ស្វាមី",
              "cashRiel": 330000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-44",
              "name": "ឪ.សិ​ ខ្លូត​ សុមាលី",
              "cashRiel": 320000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-45",
              "name": "មន្ទីរមុខងារ សាធារណៈ",
              "cashRiel": 320000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-46",
              "name": "កោះ ប៉ែន",
              "cashRiel": 265000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-47",
              "name": "អ៊ិតយាវ +ស្វាមី+កូនចៅ",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-48",
              "name": "ឧ.សិ ស៊ីម យ៉េកហួយ",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-49",
              "name": "ប្រិញ សុផល +ចាន់ណា",
              "cashRiel": 250000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-50",
              "name": "អ្នកស្រី​ មួន វណ្ណី+​ហ៊ាង ស្រីម៉ុច+ឧបាសិកា ស៊ាងលាន់",
              "cashRiel": 240000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-51",
              "name": "ឧ.សិ ស៊ុន​ ឈុនទី ព្រមទាំងបុត្រ+ចៅ",
              "cashRiel": 220000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-52",
              "name": "កញ្ញា ហ៊ត សុជាតា+គ្រួសារ",
              "cashRiel": 220000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-53",
              "name": "លោក ម៉ម ភួងតារា និលោកស្រីប្រាក់ម៉ាឡែន",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-54",
              "name": "លោកអាចារ្យ ស៊ានគួង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-55",
              "name": "ឧបាសិកា​ ឃុត ប៊ុនណាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-56",
              "name": "ស៊ា គឹមសែ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-57",
              "name": "ឧ.ស ឈាង លីមហួង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-58",
              "name": "ឧបាសិកា វរ័គាង ព្រមទាំងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-59",
              "name": "ឧ.សិ តាំង វ៉ាន់នី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-60",
              "name": "ឧ.សិ អ៊ិន លឹមស៊",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-61",
              "name": "លោក ហួង ងួនសេង នឹង​ ភរិយា ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-62",
              "name": "លោក ម៉ុកនាង + ឧ.សិ វួចលាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-63",
              "name": "លោកស្រី ប៉ឹង យុវត្តី+សហការី(មន្ទីអប់រំយុវជននឹងកីឡា)",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-64",
              "name": "ឧ.សិ អាជាលី+ឧ.សិ ឆេង តាងលាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-65",
              "name": "ឧ.សិ យិន សុខឃីម",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-66",
              "name": "ឧ.សិ អ៊ិន ណៃស៊ីម",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-67",
              "name": "ឧ.សិ ស៊ាង គឹមហ៊ន់ ព្រមទាំងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-68",
              "name": "យាយ ប៉ន ព្រមទាំងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-69",
              "name": "ឧ.ស ហ៊ី ហ៊ាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-70",
              "name": "ឧ.ស និន វ៉ាយ៉ុន ឧ.សិ ពាន មុំ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-71",
              "name": "លោក យា ហ៊ួរ និងលោកស្រី ប្រិញ ស៊ីថា កញ្ញាហួរ ដាវីន",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-72",
              "name": "ហាក់ ហុងលាប",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-73",
              "name": "ឧ.សិ ហាក់ ហុងលន់",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-74",
              "name": "ហាន់​ ស្រ៊ុន ស្រេង គឹមណាយ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-75",
              "name": "ឧ.សិ​ឆេត ស៊ាងនី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-76",
              "name": "វេជ្ជ ណែមធឿននឹងភរិយា សេង សុភក្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-77",
              "name": "ឧ.ស ហេង ផុណ្ណា+ឧ.សិ ឡាយសំណាង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-78",
              "name": "ឧ.សិ ប៊ុនផល",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-79",
              "name": "ឧ.សិ ចាប បញ្ញា",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-80",
              "name": "ឧ.សិ លី គឹមសឹង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-81",
              "name": "ឧ.សិ ទុច ណារ៉ុង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-82",
              "name": "ឧ.សិ កុល ណារ៉ែន+កូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-83",
              "name": "លោក វាន់ថា+កា ហៅចំណាន",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-84",
              "name": "លោក ប្រាក់ ណូម៉ា+លោកស្រី ហូវ ដានី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-85",
              "name": "លោក ឈង ស្រ៊ាន នឹង លោកស្រី ហៅ ចេង",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-86",
              "name": "ឧ.សិ គឹម សុខុន កូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-87",
              "name": "ឧ.សិ ឃួន សាឃីម+កូនចៅ+ចៅទួត",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-88",
              "name": "ប្រជាការពារ បឹងស្នាយ",
              "cashRiel": 180000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-89",
              "name": "លោកស្រី លឹម រុនរស្មី និងក្រុមគ្រួសារ",
              "cashRiel": 160000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-90",
              "name": "បូ ស៊ីរ៉ាត",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-91",
              "name": "ឧបាសក ទូច ស្រេង ឧបាសក ជាអឿន និងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-92",
              "name": "ជំទាវ លន់ សុម៉ានី",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-93",
              "name": "ឧ.ស ពឿន ឧ.សិ ហាក់ ហុច",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-94",
              "name": "ឧ.ស ហែម មុន្នី ឧ.សិ ឡេង សុខេង",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-95",
              "name": "ឧបាសិកា នង ស៊ីផន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-96",
              "name": "លោក សំ អ៊ឹមស្រ៊ុន នឹង អ៊ុំសាលួន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-97",
              "name": "ឧ.សិ ស៊ា ឈុនហាក់",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-98",
              "name": "លោកតា ស្រន់ លោកយាយ ស្រ៊ាន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-99",
              "name": "ឧ.សិ ស៊ាម ផេង ព្រមទាំងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-100",
              "name": "មហាឧបាសក​ហួត វ៉ាន់ថេង និងឧ.សិ ហ៊ិន ស៊ីមហាន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-101",
              "name": "ស៊ាម​អេង សំ អ៊ាត ឆវី ឆៃ ភារិន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-102",
              "name": "ឧ.សិ សាត សុផា",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-103",
              "name": "ឧ.សិ​ គី លាងហ៊ុន",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-104",
              "name": "លោក ឈីន បុល+ឧ.សិ ជីនាង",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-105",
              "name": "លោក ម៉ី ពទ្ធី+លោក ស្រីមា សុខហង",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-106",
              "name": "ឧ.ស អ៊ុន សុផា ឧ.សិ ថ្លាង ជា",
              "cashRiel": 140000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-107",
              "name": "ឧ.សិ អេង រិទ្ធីវី",
              "cashRiel": 130000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-108",
              "name": "លោកផល្លា+ទុចយ៉េកគាង+ទូច​ យ៉េកលាង+ចែស្រ៊ី+បងភាព",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-109",
              "name": "ឧ.សិ​អ៊ឹង ថូ ព្រមទាំងកូនចៅ",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-110",
              "name": "វត្តថ្មី",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-111",
              "name": "ឧ.សិ យូ ហុងស៊ីម",
              "cashRiel": 120000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-112",
              "name": "គុត ម៉ាលី គុត សិទ្ធី",
              "cashRiel": 117000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-113",
              "name": "លោកស្រី សាន ធារី និងស្វាមី",
              "cashRiel": 117000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-114",
              "name": "ឧ.ស អ៊ុល ហាក់ ឧ.សិ ទុន ស៊ីម",
              "cashRiel": 110000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-115",
              "name": "យាយ អ៊ិន ណៃស៊ីន​",
              "cashRiel": 110000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-116",
              "name": "ឧ.សិ ហេង ស៊ី ថន",
              "cashRiel": 110000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-117",
              "name": "ឯកឧត្តម តាំង ម៉េងលាង និងលោកជំទាវ ថន សាឃឿន+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-118",
              "name": "ស៊ី ហេង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-119",
              "name": "តាស៊ាម យាយរុន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-120",
              "name": "ឧ.សិ ចាប ចាន់ថា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-121",
              "name": "ឪសិកា ញ៉+ស៊ុមនិន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-122",
              "name": "ឧបាសិកា ហេង ងន់អ៊ីម ព្រមទាំងប្អូន​ និង​ ក្មួយ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-123",
              "name": "ឧបាសក ទូច ស្រេង ឧបាសក ជាអឿន និងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-124",
              "name": "គីម ផល្លី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-125",
              "name": "ឧ.សិ ស​ សារ៉េត",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-126",
              "name": "ឧ.សិ អ៊ួន សុខ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-127",
              "name": "លោកយាយ អុក",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-128",
              "name": "លោកយាយ ហាក់ លោកស្រី យិន អ៊ីម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-129",
              "name": "តាអឺ យាយហ៊ាង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-130",
              "name": "ឧ.សិ ពេញ សំអឿន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-131",
              "name": "ម៉ម គឹមអៀង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-132",
              "name": "ឧ.សិ ហាក់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-133",
              "name": "ឧ.ស ជួង ចាន់ ឧ.សិ ស៊ីវ ស៊ីថា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-134",
              "name": "ឧ.សិ យឹប យឿង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-135",
              "name": "ឧ.ស ពឿន ឧ.សិ ហាក់ ហុច",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-136",
              "name": "ខៀវស្រ៊ាង ត្រឹងព្រីម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-137",
              "name": "រឿន រីម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-138",
              "name": "ឧ.ស ឌុល ឈាង+ឈិច អេង ហ៊ន់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-139",
              "name": "ឧសិ. ហេង ណារ៉ាត់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-140",
              "name": "ឧបាសិកា សេង ញំ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-141",
              "name": "សប្បុរស",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-142",
              "name": "លោក តុល ធឿន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-143",
              "name": "ឧ.សិ តុប​ យ៉យ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-144",
              "name": "ជិន វណ្ណះ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-145",
              "name": "គ្រូវ៉ាន់ យាយអិត",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-146",
              "name": "អឿន សុភ័ណ្ឌ+អន សុភី+ សរ សារី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-147",
              "name": "ឧ.ស ហេង ពុធឆាយ+ឧ.សិ យីហួត វិសិដ្ឋ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-148",
              "name": "ឧ.សិ ហ៊ឹម ធីរ៉ាត",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-149",
              "name": "ឧ.ស សេង សុដ្ឋា+ ឧ.សិ យូធារី ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-150",
              "name": "ហួត ចាន់ រ៉ាវុទ+ ស្វាមី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-151",
              "name": "លោក យាយ​ ឌី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-152",
              "name": "ឧ.សិ សេងស៊ឺដេត",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-153",
              "name": "ឧ.ស សាន់ ណាំ +ឧ.ស ស៊ាម យូសេង+ឧ.សិ គឹម សុភា+ថន ឈាន់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-154",
              "name": "លោក សឹងហួរ+ ដោ ប្រាថ្នា ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-155",
              "name": "លោកឈឹម លីណា លោកស្រី អាន ខន្តី ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-156",
              "name": "ឧ.សិ ច្រឹង ណៃអេងព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-157",
              "name": "ឧ.សិ ហេង ដាលី ឧ.សិ ហេង ថាវី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-158",
              "name": "តាអៀង យាយអូន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-159",
              "name": "គី មុំព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-160",
              "name": "ឧ.ស អែល ណង+ឧ.សិ ឡុង កេតណា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-161",
              "name": "យិន យាបរ៉ាទី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-162",
              "name": "ស៊ិម ណារី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-163",
              "name": "ឧ.សិ ធី គឹមស៊ុន ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-164",
              "name": "ឧ.សិ នៅ ផល្លី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-165",
              "name": "ឧ.សិ ហ៊ូ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-166",
              "name": "ឧ.សិ ស៊ីម យ៉យ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-167",
              "name": "ឧ.ស សូ ផល",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-168",
              "name": "ឧ.ស គួយ ចាន់ថន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-169",
              "name": "ហៃ សុខែម និងស្វាមី+ហៃ សុខុម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-170",
              "name": "ឌៀប សុគីន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-171",
              "name": "លោក ប៊ុម ប៊ន់ និងឧ​.សិ តេន សុខា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-172",
              "name": "លោក ឡាំ ណារិន+ហេង ម៉ាឡែន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-173",
              "name": "លោកគ្រូ សារី កុសល និងភរិយា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-174",
              "name": "ឧ.សិ សុង សុខ+អ្នកគ្រូ ហ៊ូ វួចគា+ហ៊ូ ចាន់ណា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-175",
              "name": "ឧ.សិ នាង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-176",
              "name": "គុត ម៉ាលី គុត សិទ្ធី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-177",
              "name": "ស៊ាន សុខខន",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-178",
              "name": "តាំង ស៊ាមឆេង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-179",
              "name": "ឧ.សិ រស់ សុភាព",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-180",
              "name": "វេជ្ជ ខ្វាត់ ផូរ នឹង ភរិយា ជ័យ រីយ៉ា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-181",
              "name": "សួន ថាងនឹង អ្នកស្រី ណារី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-182",
              "name": "ឧ.សិ តឹក ផល្លា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-183",
              "name": "ហ៊ួ សុផា ព្រមទាំងកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-184",
              "name": "ឧ.ស ជិន ឧ.សិ រ៉េត ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-185",
              "name": "លោកយាយ ពិន ស្រីនាង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-186",
              "name": "ភូមិថ្មគោល ឃុំរអាង ស្រុកកំពង់សៀម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-187",
              "name": "ឧ.សិ លី វាសនា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-188",
              "name": "ឧ.សិ មាស សុខា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-189",
              "name": "ឧ.សិ លាង ស្រ៊ី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-190",
              "name": "ឧ.សិ ឡាំង ស៊ីម",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-191",
              "name": "ឧ.ស ចាយ សុខុម+ឧ.សិ លុយ ឆេងគី",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-192",
              "name": "ឧ.ស ស៊ីមស្រ៊ុន+ឧ.សិ សាន រ៉េន កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-193",
              "name": "ឧ.ស សុខ ឆុំ+ឧ.សិ ងួន នាង+កូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-194",
              "name": "ឧបាសិកា យឹម ថន ហៅពេជ្យ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-195",
              "name": "ឧបាសិកា ធីម ថុល + ឧបាសិកា ទុច​ ស្រស់",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-196",
              "name": "លោកមាន សុខឃីម លោកស្រី សុខ ចាន់ថា",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-197",
              "name": "ឧ.សិ យាម សុខុន",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-198",
              "name": "ឧ.សិ ព្រីងនាង ព្រមទាំងកូនចៅ",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-199",
              "name": "ឧ.សិ ស៊ឹម ម៉ៅ",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-200",
              "name": "ឧ.សិ វន ចាន់ធឿន",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-201",
              "name": "លោក ច័ន្ទ ប៊ុននី និងភរិយា +លោកស្រី អ៊ាន ដានឿន",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-202",
              "name": "ឧ.សិ លូង ស៊ាងហោ+ឧ.សិ យ៉េក ហុង+ឧ.សិ នួន សុខា",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-203",
              "name": "ឧ.សិ នួន សំបូរ",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-204",
              "name": "ឧបាសិកា យោក ឆាយ នឹង ស្រី ពៅ",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-205",
              "name": "ឧបាសិកា ខាត់គីម",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-206",
              "name": "តា​ឈឿន យាយ ណាច",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-207",
              "name": "ឧ.សិ នាងម៉ាយ៉ាន+នាង ណារ៉េត+នាង ម៉ាយឿន",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-208",
              "name": "ឧ.សិ ព្រូ លាងហ៊ត់",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-209",
              "name": "ឌុច សាវីន​ +សុន រ៉ាម៉ន + ឌុច សុខដា ព្រមទាំងកូន",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-210",
              "name": "ឧ.សិ ឈុំ ស៊ី",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-211",
              "name": "ឧ.សិ យី អ៊ាង",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-212",
              "name": "លោកអាចារ្យហេង ឧ.សិ ដា+ចាន់ឌី",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-213",
              "name": "ឧ.ស ឃី ហោ និងឧ​​.សិ យឹក គីមលាង",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-214",
              "name": "ឧ.ស ស៊ូអឿន នឹង ឧ.សិ​ តែន គឹមលាន+ឧ.សិ យាយមី",
              "cashRiel": 65000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-215",
              "name": "លឹម ទាង ព្រមទាំងកូនចៅ",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-216",
              "name": "ឧបាសិកា ស៊ីន​",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-217",
              "name": "ឧ.សិ គូ ស៊ាងអ៊ីម+កញ្ញា អឿន+ អ្នកស្រី ឈុន អេង",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-218",
              "name": "អឿ ជឿន",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-219",
              "name": "ឧ.សិ ស្រ៊ុន ពៅ+សារឿន រីម",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-220",
              "name": "លោក សេងកុសល",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-221",
              "name": "ឧ.សិ ហៃ មុន្នី",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-222",
              "name": "អ៊ន សម្ភស្ស",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-223",
              "name": "សាញ់ ចន្ធូ និងហួយ ប៊ុនហៀង",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-224",
              "name": "យាយ ផល",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-225",
              "name": "នឿន+ផល្លី ព្រមទាំងបុត្រ",
              "cashRiel": 55000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-226",
              "name": "ឧ.ស រុន ឧ.សិ ស៊ាងហ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-227",
              "name": "ឧ.សិ លី ហ្គេកម៉េង+ស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-228",
              "name": "យាយ សាន់ គឹមលី និងស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-229",
              "name": "ប៉ោ សេងអាត ព្រមទាំងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-230",
              "name": "អ្នកស្រី គួយ តេកឆាន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-231",
              "name": "លោក គង់ ជរ អ្នកស្រីគួយ តេកស៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-232",
              "name": "ឪក លាងហេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-233",
              "name": "ឧបាសិកា ទូចសុខុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-234",
              "name": "ឧបាសិកា ទូចសុខុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-235",
              "name": "ឧ.ស ពេជ្រ សុផល",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-236",
              "name": "ឧសិការ ណោស្រ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-237",
              "name": "ឧ.សិ ស​ សារ៉េត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-238",
              "name": "យាយ ធីម",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-239",
              "name": "ងូវ ឈអេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-240",
              "name": "យាយ អាន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-241",
              "name": "ឧ.សិ កែវ សំអឿន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-242",
              "name": "ពេញ ហេន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-243",
              "name": "ស៊ូ រុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-244",
              "name": "មាន សំណាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-245",
              "name": "ផល្លា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-246",
              "name": "ឈុន ស្រ៊ី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-247",
              "name": "ឧ.សិ ម៉ៅ យឿន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "អេស៊ីលីដា"
            },
            {
              "id": "បរិយាយថ្ងៃទី១-248",
              "name": "ឧ.សិ ជួន សម្បត្តិ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-249",
              "name": "ឧ.សិ​ មឹង រំ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-250",
              "name": "ឧបាសិកា ទូច​ ថៃ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-251",
              "name": "ឧបាសិកា ឌុច ភឿន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-252",
              "name": "ឧបាសក លាង​ ហូ ឧបាសិកា សៅ សម្បត្តិ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-253",
              "name": "ឧបាសិកា យួន ពៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-254",
              "name": "ឧបាសិកា អ៊ីមប៉ាច",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-255",
              "name": "ឧបាសិកា លុយ+ឧបាសិកា ស្រ៊ូយ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-256",
              "name": "ជ្រុន ស្រី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-257",
              "name": "ណី យ៉េង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-258",
              "name": "ឧបាសក ទូច​ ចាន់ថន ឧបាសិកា ឈួនឡា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-259",
              "name": "ឧបាសក គឹម អុនថន + បុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-260",
              "name": "ជួង ផល្លា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-261",
              "name": "ឧ.ស កៅ ប៉េងរុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-262",
              "name": "ឧ.សិ យេ​ រ៉ាន់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-263",
              "name": "ឧ.សិ គឹម ច័ន្ទថន+ គឹម ច័ន្ទធារ៉ា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-264",
              "name": "ញោម អេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-265",
              "name": "យាយ ​រ៉ា នឹង សឿន ស្រីម៉ៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-266",
              "name": "តាំង ឡាគី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-267",
              "name": "ស៊ុយ វុទ្ធី + វ៉ន សុផល",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-268",
              "name": "ហេង ងួនលាភ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-269",
              "name": "ជាតិ សុជាតា ព្រមទាំងម្ដាយ គីមអេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-270",
              "name": "ឧ.ស តាំង ស៊ាត់ ឧ.សិ ម៉ក់ គឹមស្រន់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-271",
              "name": "អ៊ុន សាវុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-272",
              "name": "ឧ.សិ សុង យ៉េក នឹង លោក​ ថុង ហេង+ ឧ.សិ ហ៊ងភេកហ៊ាប",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-273",
              "name": "ឧ.សិ លាវ គឹមស្រ៊ាង នឹងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-274",
              "name": "លោក ភោគ សោភា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-275",
              "name": "លោកស្រេងពៅ អ្នកស្រី ថៃ ស៊ូហ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-276",
              "name": "ណេង គឹមឆេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-277",
              "name": "ពន្លក ស្រីនាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-278",
              "name": "ណារ៉ន ស្រីវ៉ា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-279",
              "name": "ហ៊ី ធាវី និង ស សុភា ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-280",
              "name": "ខៀវ សុភា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-281",
              "name": "ជាប ឈាងឡេង ព្រមទាំងកូន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-282",
              "name": "ឧ.សិ ជូ ស៊ីថប",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-283",
              "name": "ឈុន សុគន្ធ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-284",
              "name": "ស ផាន់ណា+ភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-285",
              "name": "សឹម សេងគួង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-286",
              "name": "ឧ .សិ ឡាក់ហ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-287",
              "name": "ឧ.សិ គិនវ៉ាន្នី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-288",
              "name": "ឧ.សិ សៀង សុផល",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-289",
              "name": "អ៊ាមលី+សុខ ហួរ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-290",
              "name": "អាន សុខរ៉ាមី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-291",
              "name": "ឧ.សិ​ឡាំង ហ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-292",
              "name": "លោកតាណែត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-293",
              "name": "ឧ.សិ ទី សាម៉ុល ម៉ៃលុច ទីយូគាង ទីបូណា និងកញ្ញាស្រីណា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-294",
              "name": "ស៊ា វុនថា ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-295",
              "name": "រស់ ផា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-296",
              "name": "លោកស្រី សយ ស៊ាង ឡេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-297",
              "name": "លឿង ថាវី+ស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-298",
              "name": "ឧ.សិ ហោ វួចស៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-299",
              "name": "ឧ.សិ​ឈាវ ផាន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-300",
              "name": "កន ថេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-301",
              "name": "យាយ សំអុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-302",
              "name": "លោក ហេង ស៊ា និងលីចាន់ដា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-303",
              "name": "ឧ.សិ នាង គឹមហ៊ន់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-304",
              "name": "លី ឆៃលួន ជី ចន្ថា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-305",
              "name": "ឈន ចាន់ណា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-306",
              "name": "ឧ.សិ អៀវ ភាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-307",
              "name": "លោកស្រី កែវ សុចន្ទី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-308",
              "name": "មិត្ត ប៊ុនថា+គ្រុយ សារ៉ាត+សួន ស៊ីណាត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-309",
              "name": "ឧ.សិ យឹម ណុច",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-310",
              "name": "លោក មុំ ដារ៉ា អ្នកស្រីឈឹម ស៊ីណា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-311",
              "name": "លោកយាយ ឈិន សេង ព្រមទាំងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-312",
              "name": "ឧ.សិ ងន់ ម៉េង ហ៊ត់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-313",
              "name": "ឡៃ សុខហេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-314",
              "name": "ឧ.សិ​ឡៃ សុខញ៉",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-315",
              "name": "អុច សុខខេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-316",
              "name": "អ៊ុជ ពិសិដ្ឋ និងភរិយា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-317",
              "name": "លោក ញ៊ឹក សុភី+អ្នកស្រី ហេង បុប្ផា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-318",
              "name": "ហេងសា និង លីចាន់ដា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-319",
              "name": "ឧ.សិ​អ៊ាង ទូច",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-320",
              "name": "លោកស្រី ម៉ឹង យុវត្តីនិងសហការី",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-321",
              "name": "លោកស្វាយ សិដា និងហ៊ី ចិន្តា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-322",
              "name": "ឧ.ស នួន​ថៀន ឧ.សិ ជុំ សុភ័ណ ព្រមទាំងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-323",
              "name": "ភន​ សុភាព",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-324",
              "name": "អ៊ូ លាងហេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-325",
              "name": "តាំង វ៉ាន់ថា និង​ឈុន ស្រីញ៉េ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-326",
              "name": "ខាយ លាងហ៊ី និងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-327",
              "name": "គាត សុខខាន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-328",
              "name": "ឧ.សិ ឈុនមួយ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-329",
              "name": "យាយ ថៃ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-330",
              "name": "ឧ.សិ សុខឃីម",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-331",
              "name": "ជាវ អ៊ន់ សៅស្រីនាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-332",
              "name": "ឧ.សិ នៅ គឹមអ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-333",
              "name": "ឧ.សិ ឆេង អាយលាង កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-334",
              "name": "ឧ.សិ លី ស៊ីធុង កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-335",
              "name": "ឧ.សិ ឈីវ ម៉ៅ+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-336",
              "name": "ឧ.សិ ហែម សុខលីម+កូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-337",
              "name": "ស៊ាង អ៊ាន+មិន ឆេងលីម+កូនចិន្តា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-338",
              "name": "ហ៊ុន ចាន់ថា លោកស្រី គី សុខអេង ព្រមទាំងបុត្រ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-339",
              "name": "ឧ.ស តុង តន ឧ.សិ សុខ អ៊ាង+ ឧ.សិ អ៊ិន ស៊ីម",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-340",
              "name": "ឧ.សិ សាំង ស្រឿន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-341",
              "name": "ឧបាសិកា អ៊ុំ ថេង",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-342",
              "name": "ឧបាសិកា ទូច ថៃ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-343",
              "name": "ឧបាសិកា យ៉ែន ស្រ៊ន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-344",
              "name": "លោក យាយ លួនធឿ​",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-345",
              "name": "យាយ ស្រឿន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-346",
              "name": "សុខ ផារី ព្រមទាំងបុត្រ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-347",
              "name": "គីម សុខឈួន+កុក លី ព្រមទាំងបុត្រ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-348",
              "name": "ឧ.សិ ណៃ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-349",
              "name": "ឧ.សិ ខៀវ​ឈុនលី​+ ភរិយា+កូនចៅ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-350",
              "name": "ហ៊ី សុផល",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-351",
              "name": "ឧ.សិ ឆាន់ ចាន់ថន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-352",
              "name": "សេង សាម៉ុល",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-353",
              "name": "លោកគ្រូ ជា សុខចំរើន ឌិន គឹមហ៊ន់",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-354",
              "name": "លោក ផាន់​សុផល លោកស្រី ម៉ុន​សារឿន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-355",
              "name": "ឧ.សិ ហាក់ ណៃស៊ាង និងកូនចៅ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-356",
              "name": "លោក ប៊េត ហ៊ត+ភរិយា ព្រមទាំងបុត្រ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-357",
              "name": "លន់ ធា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-358",
              "name": "សឿង ប៊ុនណេ+ឧ.សិ ឃុនម៉ាលីស",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-359",
              "name": "ឧ.សិ ប៊ុត គឹមហាក់",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-360",
              "name": "ឧ.សិ បូប ស៊ា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-361",
              "name": "ឧ.សិ ទេស សុវណ្ណ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-362",
              "name": "ស៊ីន សុខហេង + គី ស៊ីវ ឡាង",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-363",
              "name": "សោ ហ៊ុយ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-364",
              "name": "ប៉ាន់​ ណារិន ហៅមុំ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-365",
              "name": "ស្រេង គឹមណាយ ស្រែង សុខយីន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-366",
              "name": "ឯក ចាន់ថន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-367",
              "name": "ភី វណ្ណា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-368",
              "name": "ឧ.សិ ឡោ គឹមហ៊ាន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-369",
              "name": "ឧ.សិ​ លី សុជាតិ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "អេស៊ី"
            },
            {
              "id": "បរិយាយថ្ងៃទី១-370",
              "name": "យុន ណាវី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-371",
              "name": "ចែធា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-372",
              "name": "ហ៊ាង រ៉េន ព្រមទាំងបុត្រ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-373",
              "name": "លោកយាយ អ៊ួក នី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-374",
              "name": "អុំ ណារិន",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-375",
              "name": "ឧ.ស ងន់ ញ៉ ឧ.សិ ហៀប ធារី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-376",
              "name": "ញោម វ៉ា",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-377",
              "name": "ឧ.សិ ឆុន+ ស្វាមី កូនចៅ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-378",
              "name": "ឧ.ស ឌុច ផួន",
              "cashRiel": 35000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-379",
              "name": "សបុរស",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-380",
              "name": "ឧបាសិកា ​យឹមផានី +ស្វាមី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-381",
              "name": "ឧបាសក យឹមផានី+ស្វាមី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-382",
              "name": "ឧបាសិកា​​ យឹម ផល ហៅ ប៉ុក",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-383",
              "name": "យាយ សឿន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-384",
              "name": "ឧ.សិ ហាក់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-385",
              "name": "ឡេង ហ៊ាប",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-386",
              "name": "ឧ.សិ នួន ផាត់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-387",
              "name": "គ្រូដា យាយអឿន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-388",
              "name": "ឧ.សិ លន់ រឿន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-389",
              "name": "ឧ.សិ នួន ផាន់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-390",
              "name": "តាសៀង យាយថា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-391",
              "name": "ឧបាសិកា ហស់ ថុល",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-392",
              "name": "ឧបាសិកា សែមតុំ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-393",
              "name": "ឧបាសិកា យ៉ែម ចំរើន ព្រមទាំងបុត្រ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-394",
              "name": "លោកស្រី ខៀវ សាម៉ុន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-395",
              "name": "សៅ​ ខុម",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-396",
              "name": "លោកយាយ សុង យ៉េក+លោកថុង ហេង+ហ៊ង ភេក ហ៊ាប",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-397",
              "name": "ឧ.សិ ទី គឹមស៊ន់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-398",
              "name": "ជួង ថា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-399",
              "name": "ចំរ៉ុង ណាវី+យាយរ៉េត",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-400",
              "name": "ឧ.សិ ស៊ុន នាង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-401",
              "name": "អាន ចាន់ថា ព្រែកជីក",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-402",
              "name": "ថៃ ស្រី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-403",
              "name": "ឧ.សិ ម៉ម សុផាន់ណា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-404",
              "name": "លី ណារ៉ូ ប៉ុល សុផាមី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-405",
              "name": "ឧ.សិ ឆេង លន់",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-406",
              "name": "សន សំបូរ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-407",
              "name": "អ៊ុំ ច្រិប",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-408",
              "name": "ឧ.សិ ហុង គឹមយ៉េក",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-409",
              "name": "ថេង ចាន់ថា+ភរិយា ព្រមទាំងកូនចៅ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-410",
              "name": "ហឹម លន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-411",
              "name": "ឧ.សិ ទី មុយ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-412",
              "name": "ឧ.សិ ស៊ាន ចាន់ណា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-413",
              "name": "ថាយ វឌ្ឍនា",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-414",
              "name": "ស្រី អូន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-415",
              "name": "ចែណៃ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-416",
              "name": "ម៉ៅ អូន ព្រមទាំងកូនចៅ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-417",
              "name": "តាសេន យាយធេង",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-418",
              "name": "ឧ.សិ ម៉ៅ ឆេងហួយ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-419",
              "name": "ឧ.សិ​ទូច លាភ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-420",
              "name": "ហេង ភាព",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-421",
              "name": "ពូឌី +ចាន់ថន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-422",
              "name": "ឧ.សិ ស៊ាង អ៊ីម កូនចៅ",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-423",
              "name": "ខេន អ៊ីម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-424",
              "name": "ចាន់ ថន ព្រមទាំងកូន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-425",
              "name": "លោកស្រី សុខហ៊ាន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-426",
              "name": "ឧ.សិ អេង លេន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-427",
              "name": "វណ្ណា សែ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-428",
              "name": "យាយ នង ណារិន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-429",
              "name": "កាំង សុខពាំង និងភរិយា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-430",
              "name": "ឧបាសិកា​​ យឹម ផល ហៅ ប៉ុក",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-431",
              "name": "ឧសិការ ណោស្រ៊ាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-432",
              "name": "ឧ.សិ ពឹម ធីម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-433",
              "name": "ឧ.សិ ជួន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-434",
              "name": "ទូច ភាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-435",
              "name": "ឧ.សិ ផល្លី លោកអេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-436",
              "name": "វ៉ា ថេន ហាក់​ញ៉",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-437",
              "name": "ឧ.សិ អិត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-438",
              "name": "សៅ ល័ក្ខ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-439",
              "name": "ឧបាសិកា​​ ណាំ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-440",
              "name": "ឧបាសិកា កែម ព្រមទាំងបុត្រ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-441",
              "name": "លោកស្រី កែវសាភាន ព្រមទាំងកូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-442",
              "name": "យ៉េម ស៊ីណាត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-443",
              "name": "ទូច ចន្ថា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-444",
              "name": "រ៉េន ចន្ធូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-445",
              "name": "វឿន ស្រ៊ុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-446",
              "name": "ហន ថាវី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "អេស៊ី"
            },
            {
              "id": "បរិយាយថ្ងៃទី១-447",
              "name": "មាឃ សុហ៊ុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-448",
              "name": "ឧ.សិ សុខអ៊ាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-449",
              "name": "លោកយាយ ហួយឹង ព្រមទាំងកូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-450",
              "name": "តាឈិម យាយស៊ី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-451",
              "name": "ឧ.ស សាន់ ណាំ + ឧ.សិ កាវ នឈាន់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-452",
              "name": "យាយ ប៉ោង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-453",
              "name": "គង់ ឆីវ៉ាត",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-454",
              "name": "ខៀវ សុភា ផុនសុខនាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-455",
              "name": "វណ្ណ សុដ្ឋានី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-456",
              "name": "ណាក់ ផល្លា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-457",
              "name": "ភីនាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-458",
              "name": "សូយ ភីនី និងស្វាមី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-459",
              "name": "ផល យ៉ារ៉េន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-460",
              "name": "ឧ.សិ ហួង សុភី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-461",
              "name": "ឧ.សិ លន់ ចន្ធូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-462",
              "name": "ងួន ស៊ីនូន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-463",
              "name": "ភេន សារឿន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-464",
              "name": "ឧ.សិ ណៃយឿន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-465",
              "name": "ម៉ុក​វណ្ណា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-466",
              "name": "ឧ.ស សៅលាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-467",
              "name": "លោកគ្រូ ស្រ៊ីម កឹមហ៊ាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-468",
              "name": "លោក ណុយ ហេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-469",
              "name": "ហ៊ុន ចាន់ថា អ្នកស្រីគី សុខអេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-470",
              "name": "ឧ.សិ ធឿន និងស្វាមី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-471",
              "name": "ឧ.សិ​នួន ម៉េងលី ព្រមទាំងកូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-472",
              "name": "លោកស្រី ហ៊ាវ ស៊ីថា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-473",
              "name": "ឧ.ស ហ៊ៅ វិចិត្រ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-474",
              "name": "កៅ សារិននិងភីន ឌីណារី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-475",
              "name": "តាសាត យាយម៉េន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-476",
              "name": "ឧ.សិ​ ជីន លីន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-477",
              "name": "យាយស្រី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-478",
              "name": "វ៉ាន បូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-479",
              "name": "ម៉ៅ បូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-480",
              "name": "ឧ.សិ សួរ ណាង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-481",
              "name": "យាយប៉ន​ព្រមទាំងកូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-482",
              "name": "ឧ.សិ អ៊ូឆៃលឹង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-483",
              "name": "ឧ.សិ ឃីម ខូវ+ស្វាមី កូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-484",
              "name": "លោក ស៊ីម ធារ៉ា+លោក ស្រី​ រិន្ធសុភ័ណ្ឌ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-485",
              "name": "តាណុប អ៊ីម+យាយ ណោ សុខឃីម",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-486",
              "name": "ឧ.សិ ណាង គឹម លន់ កូនចៅ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-487",
              "name": "ញឿន-នី",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-488",
              "name": "លោក ច្រែង សុខផន និងឧ.សិ ឃី គឹមយ៉េក",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-489",
              "name": "គ្រូវី + ហឿន",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-490",
              "name": "ឈេល ចាន់នី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-491",
              "name": "សប្បុរស",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-492",
              "name": "សប្បុរស",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-493",
              "name": "តា ដុប",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-494",
              "name": "ថៃ ទុច នឹងស្វាមី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-495",
              "name": "ឧ.សិ ជួងតៃ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-496",
              "name": "ប៉េង រតនៈ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-497",
              "name": "ស៊ីម យ៉យ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-498",
              "name": "ឧ.សិ ចាន់ស្រី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-499",
              "name": "ឧ.សិ ឡាំង អយ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-500",
              "name": "ឧ.សិ ថាច់ សុផានី",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-501",
              "name": "ឧ.សិ យូស៊ាន កូនចៅ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-502",
              "name": "ស៊ន",
              "cashRiel": 7000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-503",
              "name": "ឧ.សិ ចាន់នី",
              "cashRiel": 5000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-504",
              "name": "យាយ លែន សឿង",
              "cashRiel": 2000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី១-505",
              "name": "សប្បុរស ជិតឆ្ងាយទាំងអស់",
              "cashRiel": 602000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            }
          ]
        },
        "បរិយាយថ្ងៃទី២ (២០២៥)": {
          "label": "បរិយាយថ្ងៃទី២ (២០២៥)",
          "title": "នាមពុទ្ធបរិស័ទចូលបច្ច័យកសាងក្នុងកម្មវិធីបុណ្យកឋិនទាន ថ្ងៃទី០២ វិច្ឆិកា ២០២៥",
          "hasQr": false,
          "donors": [
            {
              "id": "បរិយាយថ្ងៃទី២-5",
              "name": "រដ្ឋបាលខេត្តកំពង់ចាម",
              "cashRiel": 10000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-6",
              "name": "ឧ.សិ គ្រុយ លាងស៊ីម ព្រមទាំងក្មួយ សោម ផល្លា និងភរិយា ម៉េង កល្យាណ",
              "cashRiel": 1400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-7",
              "name": "ឯ.ក ខែក​ សំអុន លោកជំទាវ ស៊ី វណ្ណថា",
              "cashRiel": 1000000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-8",
              "name": "ទាយក ប៉ាល់​ចាន់ថុល ព្រមទាំងបុត្រ",
              "cashRiel": 700000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-9",
              "name": "លោកគ្រូ បិយធម្មោ អ៊ុំ ហឿង",
              "cashRiel": 500000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-10",
              "name": "ឯ.ក គីម សួរភិរុណ លោកជំទាវ ឱក លីនី",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "តាមរយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-11",
              "name": "ឧ.សិ គិត នាងណេត ព្រមទាំងកូនចៅ\nលោក អេង ផា និងអ្នកស្រី សុខលាង ព្រមទាំងកូនចៅ\nលោកឡា ស៊ុន ណារ៉ា និងអ្នកស្រី អេង ផាន ព្រមទាំងកូនចៅ\nលោក សៅ ចំរើន និងឧ.សិ គិត សុផល ព្រមទាំងកូនចៅ",
              "cashRiel": 400000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-12",
              "name": "សប្បុរសជនជិតឆ្ងាយ",
              "cashRiel": 335000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-13",
              "name": "រៀម សាយឿន និងមិត្តៗព្រះធម៌",
              "cashRiel": 320000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-14",
              "name": "លោកស្រី សម ផល្លា លោកស្រី ស៊ាង វណ្ណលក្ខិណា លោកស្រី ឆាន ចន្ទធីតា",
              "cashRiel": 300000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-15",
              "name": "នូរ័ត្ន នូស៊ីថេត គាំចាន់វីឡា ស៊ុយថាច ព្រមទាំងបងប្អូន",
              "cashRiel": 220000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-16",
              "name": "លោក ចាន់ ឈឿង ឧ.សិ ចាន់ ម៉ូលី ព្រមទាំងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-17",
              "name": "លោក ម៉ែន វណ្ណា លោកស្រី​ឡុង សេរីរ័ត្ន ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-18",
              "name": "ឧ.សិ គ្រុយ លាងជុន",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-19",
              "name": "ឧ.សិ គ្រុយ ចាន់នី និងស្វាមី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-20",
              "name": "ឧ.សិ គ្រុយ វារិន និងស្វាមី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-21",
              "name": "ឧ.សិ គ្រុយ វាសនាព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-22",
              "name": "ទាយក គ្រុយ ជូហុង និងភរិយា",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-23",
              "name": "ទាយក គ្រុយ សាយ និងភរិយា ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-24",
              "name": "លោក សូណាត និងឧ.សិ អ៊ឹង ឆៃ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-25",
              "name": "ទាយិកា សោម ផល្លីន និងស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-26",
              "name": "ទាយក គាវ ហ៊ូន ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-27",
              "name": "ទាយក ខីវ​ច័ន្ទសុខា ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-28",
              "name": "ទាយក គ្រុយ ភិរក្ស ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-29",
              "name": "ទាយិកា លាវ សុភា និងស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-30",
              "name": "កូនចៅញោម ព្រៅ ភាង",
              "cashRiel": 200000,
              "cashUsd": 200,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-31",
              "name": "ព្រះរតនត្ថេរ ជា គីមនី",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-32",
              "name": "វត្តសុទស្សនារាម ជ្រោយថ្ម",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-33",
              "name": "ឧ.សិ ប៊ិន ស៊ិនលី ឧ.ស សា​លឹមអេង និងកូនចៅ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-34",
              "name": "យាយ ញ៉ កូនចៅ",
              "cashRiel": 170000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-35",
              "name": "ឧ.សិ វឿន ព្រមទាំងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-36",
              "name": "ម៉ុយ​ផល្លី ស្វាមីព្រមទាំងកូនចៅ",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-37",
              "name": "ឧ.ស​ជា អន ឧ.សិ ថេង កាក់",
              "cashRiel": 150000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-38",
              "name": "ក្រុមពុទ្ធបរិស័ទ វេន១៣កើត",
              "cashRiel": 130000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-39",
              "name": "ទាយក គ្រុយ សាន្ត និងភរិយាព្រមទាំងបុត្រ",
              "cashRiel": 130000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-40",
              "name": "អ្នកស្រី ស៊ីថា",
              "cashRiel": 130000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-41",
              "name": "សាលាបឋមសិក្សាកំពង់រលីង",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-42",
              "name": "លោក ឈាង ឆៃហ៊ាង និងភរិយា ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-43",
              "name": "ទាយិកា លាវ សុផល និងស្វាមី ព្រមទាំងបុត្រ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-44",
              "name": "ឧ.ស សៅ ចិន និងឧ.សិ ធង សារីម ព្រមទាំងលកូនចៅ",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-45",
              "name": "ហេង ទូច",
              "cashRiel": 100000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-46",
              "name": "ឧ.សិ​សេរី ផានី ព្រមទាំងកូនចៅ",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-47",
              "name": "លោក ស សារិន ឧ.សិ ជួង សុខន",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-48",
              "name": "ឧ.សិ ជីវ មួយ",
              "cashRiel": 80000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-49",
              "name": "នូ រ៉ែន",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-50",
              "name": "ព្រម សាវ៉ាត ជាណុច",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-51",
              "name": "យាយ នាង",
              "cashRiel": 70000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-52",
              "name": "អ៊ុក សារ៉ន នុយ ទ្រី ព្រមទាំងបុត្រ",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-53",
              "name": "ឧ.សិ​ ឌឿ វណ្ណា",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-54",
              "name": "ង៉ែត ម៉ាឡា ព្រមទាំងកូន​",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-55",
              "name": "ឧ.សិ លឹម ហ៊ួយ លោកស្រី ប្រាក់សាខន",
              "cashRiel": 60000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-56",
              "name": "លោកគ្រូ ប៉ុន ចាន់អុន",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "អេស៊ី"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-57",
              "name": "ស្រ៊ាង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-58",
              "name": "ស៊ីណេង",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-59",
              "name": "ឧ.សិ ស៊ាង​សុខជា",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-60",
              "name": "ឧ.សិ អ៊ិន ស៊ីថា ព្រមទាំងកូនចៅ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-61",
              "name": "យាយ គាន ជា ដាវី គឹមស្រង់",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-62",
              "name": "ឃៀ អ៊ឹម+ស៊ីម ផាត",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-63",
              "name": "ទាយិកា សោម មុំ និងស្វាមីព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-64",
              "name": "ឧ.សិ ណៃ សេង ព្រមទាំងបុត្រ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-65",
              "name": "ជិន សុជា និងកូន ជិន សុជាតិ",
              "cashRiel": 50000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "អេស៊ី"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-66",
              "name": "ឌឿ វណ្ណី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-67",
              "name": "ទាយិកា​ ឌឿ សារុំ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-68",
              "name": "ឧ.ស រឿន​ សូផាត ឧ.សិ ម៉ៅ រីមុំ",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-69",
              "name": "សៀក សៃហេង",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-70",
              "name": "ហ ភារិន វណ្ណី",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-71",
              "name": "នូ ថាច",
              "cashRiel": 40000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-72",
              "name": "លោក យាយ នេន",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-73",
              "name": "ឧ.សិ ញ៉",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-74",
              "name": "ឧ.សិ​ឃាង ស៊ីផល",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-75",
              "name": "ឧ.សិ ហួរ ស៊ុនលី",
              "cashRiel": 30000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-76",
              "name": "ឧ.សិ​ ឌុច ភឿន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-77",
              "name": "យាយ រុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-78",
              "name": "លោកផល អ្នកស្រី ថុល",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-79",
              "name": "លោកគ្រូ ឌី",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-80",
              "name": "ពិន សុខុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-81",
              "name": "គឹម​ស្រេង",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-82",
              "name": "យាយ ថា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-83",
              "name": "ទូច វណ្ណៈ និងភរិយា ជាគឹមហ៊ុច ព្រមទាំងបុត្រ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-84",
              "name": "ផុន សុខនី ភរិយា",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-85",
              "name": "ស្រ៊ី នាង នៅមាន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-86",
              "name": "មុត ចាន់ធូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-87",
              "name": "ឌឿ ឌីណា យាយចាន់",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-88",
              "name": "ចែ ណៃ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-89",
              "name": "គីម ហុន",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-90",
              "name": "លោក យង់ ធូ",
              "cashRiel": 20000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-91",
              "name": "យុន រ៉េត ផលភាក់",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-92",
              "name": "សេង ឌីណា",
              "cashRiel": 15000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-93",
              "name": "ឆាយ ឈុនឡែន ព្រមទាំងកូនចៅ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-94",
              "name": "សែម រ៉េត",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-95",
              "name": "ឧ.សិ ប៊ុន ណេ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-96",
              "name": "ស្រីទូច",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            },
            {
              "id": "បរិយាយថ្ងៃទី២-97",
              "name": "ស៊ាង លីម",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-98",
              "name": "ឧ.ស កែវ សៅ និងឧ.សិ​ចេង ឈាង លីម",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-99",
              "name": "ជា សុភ័ក្រ",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-100",
              "name": "ភាវ​ឆេងសុង និងភរិយា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-101",
              "name": "លោកយាយ ង៉ុវ អេង",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-102",
              "name": "មួយគា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-103",
              "name": "លោក បញ្ញា សេងហាក់",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-104",
              "name": "ផា គន្ធា",
              "cashRiel": 10000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-105",
              "name": "ម៉ន ចាន់ម៉ី",
              "cashRiel": 5000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-106",
              "name": "ឧ.ស ហេ ជិនថេង ឧ.សិ អ៊ា សុខុម",
              "cashRiel": 0,
              "cashUsd": 100,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": "រយៈលោកគ្រូ"
            },
            {
              "id": "បរិយាយថ្ងៃទី២-107",
              "name": "ឧ.ស ជី សុខ",
              "cashRiel": 200000,
              "cashUsd": 0,
              "qrRiel": 0,
              "qrUsd": 0,
              "note": ""
            }
          ]
        }
      },
      "summary2026": [
        {
          "id": "kts-1",
          "title": "បច្ច័យកន្លែងទទួល (ថ្ងៃទី១៤ និង ថ្ងៃទី១៥ វិច្ឆិកា ២០២៦)",
          "cashRiel": 38647400,
          "cashUsd": 1970,
          "qrRiel": 90000,
          "qrUsd": 0,
          "totalRiel": 38737400,
          "totalUsd": 1970
        },
        {
          "id": "kts-2",
          "title": "បច្ច័យតាមរយៈលោកគ្រូធំ (ថ្ងៃទី១៤-១៥ វិច្ឆិកា ២០២៦)",
          "cashRiel": 13754000,
          "cashUsd": 450,
          "qrRiel": 0,
          "qrUsd": 0,
          "totalRiel": 13754000,
          "totalUsd": 450
        },
        {
          "id": "kts-3",
          "title": "បច្ច័យប្រគេនព្រះសង្ឃ",
          "cashRiel": 27301000,
          "cashUsd": 0,
          "qrRiel": 0,
          "qrUsd": 0,
          "totalRiel": 27301000,
          "totalUsd": 0
        }
      ],
      "summary2025Sections": [
        {
          "section": "ផ្នែកកសាង ឬសង្កត់ត្រៃ (ថ្ងៃទី០១ + ថ្ងៃទី០២)",
          "day1Riel": 53000000,
          "day1Usd": 1070,
          "day2Riel": 22890000,
          "day2Usd": 300,
          "totalRiel": 75890000,
          "totalUsd": 1370
        },
        {
          "section": "ផ្នែកប្រគេនព្រះសង្ឃ (ថ្ងៃទី០១ + ថ្ងៃទី០២)",
          "day1Riel": 16044500,
          "day1Usd": 20,
          "day2Riel": 3680000,
          "day2Usd": 0,
          "totalRiel": 19724500,
          "totalUsd": 20
        },
        {
          "section": "ផ្នែកចង្ហាន់ (ថ្ងៃទី០១ + ថ្ងៃទី០២)",
          "day1Riel": 1120000,
          "day1Usd": 0,
          "day2Riel": 20000,
          "day2Usd": 0,
          "totalRiel": 1140000,
          "totalUsd": 0
        }
      ],
      "leaderNote": "ក្នុងនោះបច្ច័យ រដ្ឋមន្ត្រីក្រសួងធម្មការ ចំនួន ២,០០០,០០០ ៛ • រដ្ឋបាលខេត្តកំពង់ចាម ចំនួន ១០,០០០,០០០ ៛",
      "requisites": [
        {
          "id": "req-1",
          "name": "ត្រៃ",
          "qty": 159
        },
        {
          "id": "req-2",
          "name": "លៀង",
          "qty": 251
        },
        {
          "id": "req-3",
          "name": "ស្បង់",
          "qty": 32
        },
        {
          "id": "req-4",
          "name": "បាត្រ",
          "qty": 46
        }
      ]
    }
  }
};
