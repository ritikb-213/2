// Photography from Unsplash, all under the free Unsplash License (free for commercial use,
// no attribution required). Each entry keeps its source page for reference.
// Served from Unsplash's CDN with size/format parameters.
const u = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const photo = (id, page, alt) => ({
  src: u(id),
  sm: u(id, 900),
  page: `https://unsplash.com/photos/${page}`,
  alt,
});

export const img = {
  gavelDark: photo('photo-1769029265788-d7921a103403', 'T69Smz0SJ6w', 'Wooden judge’s gavel on a dark desk'),
  courtroom: photo('photo-1568092806323-8ec13dfa9b92', 'HpmDAS1Dozs', 'Interior of a wood-panelled courtroom'),
  justice: photo('photo-1589829545856-d10d557cf95f', 'DZpc4UY8ZtY', 'Statue of Lady Justice holding scales and a sword'),
  justiceAlt: photo('photo-1589994965851-a8f479c573a9', 'yCdPU73kGSc', 'Lady Justice statue with scales'),
  library: photo('photo-1505664194779-8beaceb93744', 'zeH-ljawHtg', 'Law library shelves with classical busts'),
  bookcase: photo('photo-1479142506502-19b3a3b7ff33', 'jKU2NneZAbI', 'Leather-bound law books in a glass bookcase'),
  boardroom: photo('photo-1573164574572-cb89e39749b4', 'faEfWCdOKIg', 'Professionals in a boardroom meeting'),
  briefing: photo('photo-1573167507387-6b4b98cb7c13', 'Q80LYxv_Tbs', 'Legal briefing around a conference table'),
  drafting: photo('photo-1450101499163-c8848c66ca85', 'OQMZwNd3ThU', 'Professional drafting a document'),
  signing: photo('photo-1758518731462-d091b0b4ed0d', 'iPheGw7_UaI', 'Business people signing a contract'),
  conference: photo('photo-1431540015161-0bf868a2d407', 'GWe0dlVD9e0', 'Conference room with an oval table'),
  gavelMarble: photo('photo-1589391886645-d51941baf7fb', '6sl88x150Xs', 'Gavel and sound block on marble'),
  pen: photo('photo-1521791055366-0d553872125f', 'GJao3ZTX9gU', 'Signing a legal document with a pen'),
  columns: photo('photo-1603644448048-28a7e5122f0a', '0LUqdizULdY', 'Stone columns inside a palace of justice'),
  review: photo('photo-1562564055-71e051d33c19', 'HJckKnwCXxQ', 'Two professionals reviewing and signing documents'),
  discuss: photo('photo-1758518729912-bf3a84c400e0', 'XjJmfN7QJj4', 'Colleagues discussing documents at a desk'),
  hearing: photo('photo-1596574027151-2ce81d85af3e', 'P5YN73KrUAA', 'Advocate addressing a panel at a hearing'),
  gavelBook: photo('photo-1767972159871-b9f5d320be2b', 'NB1dUts3ROU', 'Gavel resting on a closed law book'),
  papers: photo('photo-1771758249853-415175dc29b9', '3CLPBgNuX40', 'Stack of statutory filings and papers'),
};

// Rotating banner images for service pages.
export const serviceImages = [img.gavelMarble, img.pen, img.columns, img.review, img.hearing, img.gavelBook, img.bookcase, img.drafting];

// Article banners by category.
export const categoryImages = {
  RBI: img.columns,
  SEBI: img.briefing,
  'Current Affairs': img.justiceAlt,
  'Companies Act,2013': img.library,
  'Indirect Tax': img.papers,
};

// ---------- Hover photos: one per practice area and field of law ----------
const t = (id, page, alt) => ({ ...photo(id, page, alt), thumb: u(id, 240), hover: u(id, 640) });

const topic = {
  startup: t('photo-1606857521015-7f9fcf423740', 'YI_9SivVt_s', 'Founders working in a start-up office'),
  founders: t('photo-1758873272412-7166447a94ae', '1tWSpIVPi78', 'Two people discussing a diagram on a chart'),
  building: t('photo-1470075801209-17f9ec0cada6', 'zwe--GYIZtc', 'Modern glass corporate building at dusk'),
  planner: t('photo-1435527173128-983b87201f4d', 'FoKO4DpXamQ', 'Monthly planner open on a wooden desk'),
  analytics: t('photo-1551288049-bebda4e38f71', 'JKUTrJ4vK00', 'Performance analytics on a laptop'),
  puzzle: t('photo-1776057441344-38e0587ad1e6', 'EwVWnl4Z4Wo', 'Hands connecting puzzle pieces'),
  handshake: t('photo-1758519288905-38b7b00c1023', 'lZXX-QVdyXY', 'Two businessmen shaking hands across a table'),
  stocks: t('photo-1611974789855-9c2a0a7236a3', 'fiXLQXAhCfk', 'Stock market candlestick chart'),
  stocks2: t('photo-1560221328-12fe60f83ab8', 'Wb63zqJ5gnE', 'Monitor displaying market graphs'),
  coins: t('photo-1604594849809-dfedbc827105', '1zO4O3Z0UJA', 'Stacks of coins representing funding'),
  columns: t('photo-1768617154318-b2caa1e97a60', 't0bJlqg3jeU', 'Neoclassical government building with tall columns'),
  govt: t('photo-1523292562811-8fa7962a78c8', 'o0kbc907i20', 'White government building under a clear sky'),
  seal: t('photo-1526979887034-612a597add81', 'HC2R5chgLMw', 'Brass seal stamp'),
  stamp: t('photo-1619418602850-35ad20aa1700', '7PMGUqYQpYc', 'Wooden rubber stamp on a document'),
  currency: t('photo-1580519542036-c47de6196ba5', 'SAYzxuS1O3M', 'International banknotes'),
  globe: t('photo-1521295121783-8a321d551ad2', 'nXt5HtLmlgE', 'World globe'),
  calculator: t('photo-1626266061368-46a8f578ddd6', 'JhevWHCbVyw', 'Person using a calculator at a desk'),
  receipt: t('photo-1731686602391-7484df33a03c', 'recgFWxDO1Y', 'Receipt on a wooden table'),
  figures: t('photo-1579532582937-16c108930bf6', 'tuJ3tXSayco', 'Paper filled with figures'),
  signing: { ...img.signing, thumb: u('photo-1758518731462-d091b0b4ed0d', 240), hover: u('photo-1758518731462-d091b0b4ed0d', 640) },
  boardroom: { ...img.boardroom, thumb: u('photo-1573164574572-cb89e39749b4', 240), hover: u('photo-1573164574572-cb89e39749b4', 640) },
  gavel: { ...img.gavelMarble, thumb: u('photo-1589391886645-d51941baf7fb', 240), hover: u('photo-1589391886645-d51941baf7fb', 640) },
};

/** Hover photo for each service, keyed by slug. */
export const serviceHover = {
  'business-registration-incorporations': topic.startup,
  'services-under-companies-act-2013': topic.building,
  'annual-retainer-ship-services': topic.planner,
  'xbrl-annual-filling': topic.analytics,
  'corporate-restructuring-services': topic.puzzle,
  'corporate-legal-agreements-contracts': topic.signing,
  'corporate-law-advisory-services': topic.handshake,
  'capital-market-stock-exchanges-sebi-compliances': topic.stocks,
  'mobilization-of-finance': topic.coins,
  'appearing-before-regulatory-authorities': topic.columns,
  trademark: topic.seal,
  'foreign-exchange-management-act-1999': topic.currency,
  'vat-cst': topic.calculator,
  'service-tax': topic.receipt,
  'other-services': topic.figures,
};

/** Hover photo for each field of law, keyed by its label. */
export const fieldHover = {
  'Corporate Laws': topic.boardroom,
  'Securities Laws': topic.stocks2,
  'FDI & Foreign Exchange Laws': topic.globe,
  'Legal Contracts & Litigations': topic.gavel,
  'Trademark Laws for Brand Protection': topic.stamp,
  'Liaison Services for Government Approvals': topic.govt,
  'Establishment of New Business Entities': topic.founders,
};

/** Hover photo for each quality promise, matching the Services hover effect. */
export const promiseHover = {
  Dedication: topic.signing,
  Commitment: topic.handshake,
  Competence: topic.boardroom,
  Conversance: topic.planner,
  Persistence: topic.puzzle,
};
