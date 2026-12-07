/**
 * Pet insurance providers shown on the Insurance companies screen.
 * Add more entries later — each can open its own screen / flow.
 */
export const INSURANCE_COMPANIES = [
  {
    id: 'guavasure',
    name: 'GuavaSure',
    subtitle: 'Pet wellness plans & insurance',
    logo: require('../assets/insurance/guavasure-logo.png'),
    /** Stack screen to open when the company is selected */
    screen: 'Insurance',
  },
];

export const getInsuranceCompanies = () => INSURANCE_COMPANIES;

export const getInsuranceCompanyById = id =>
  INSURANCE_COMPANIES.find(company => company.id === id) || null;
