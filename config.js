window.SAAS_CONFIG = {
  supportWhatsApp: '22898966197',
  currencies: {
    FCFA: { symbol: 'FCFA', position: 'after', decimals: 0, sep: '\u00a0', dec: ',' },
    EUR: { symbol: '€', position: 'after', decimals: 2, sep: '\u00a0', dec: ',' },
    USD: { symbol: '$', position: 'before', decimals: 2, sep: ',', dec: '.' },
    CAD: { symbol: '$ CAD', position: 'after', decimals: 2, sep: '\u00a0', dec: ',' },
    CHF: { symbol: 'CHF', position: 'after', decimals: 2, sep: '\u00a0', dec: ',' },
    GBP: { symbol: '£', position: 'before', decimals: 2, sep: ',', dec: '.' },
    GHS: { symbol: '₵', position: 'after', decimals: 2, sep: '\u00a0', dec: ',' },
    NGN: { symbol: '₦', position: 'after', decimals: 0, sep: '\u00a0', dec: ',' },
    KES: { symbol: 'KES', position: 'after', decimals: 0, sep: '\u00a0', dec: ',' },
    RWF: { symbol: 'RWF', position: 'after', decimals: 0, sep: '\u00a0', dec: ',' },
    ZAR: { symbol: 'R', position: 'after', decimals: 2, sep: '\u00a0', dec: ',' }
  },
  paymentMethodsByCurrency: {
    FCFA: ['TMoney (Mixx by Yas)', 'Moov Money (Flooz)', 'Wave', 'Orange Money', 'MTN MoMo', 'Espèces', 'Virement bancaire'],
    CAD: ['Virement Interac (e-Transfer)', 'Carte bancaire (Visa / Mastercard)', 'PayPal', 'TapTap Send / Remitly', 'Espèces', 'Chèque'],
    USD: ['Zelle', 'Cash App', 'Venmo', 'Carte bancaire (Visa / Mastercard)', 'PayPal', 'TapTap Send', 'Espèces'],
    EUR: ['Virement bancaire / SEPA', 'Wero / Lydia / Revolut', 'Carte bancaire', 'PayPal', 'Espèces'],
    CHF: ['TWINT', 'Virement bancaire / QR-facture', 'Revolut / PayPal', 'Espèces'],
    GBP: ['Bank Transfer (Faster Payments)', 'Monzo / Revolut', 'PayPal', 'Espèces (Cash)'],
    KES: ['M-Pesa', 'Airtel Money', 'Virement bancaire', 'Espèces'],
    GHS: ['MTN MoMo', 'Telecel Cash', 'Virement bancaire', 'Espèces'],
    NGN: ['Virement bancaire', 'OPay', 'PalmPay', 'Moniepoint', 'Espèces'],
    RWF: ['MTN MoMo', 'Airtel Money', 'Virement bancaire', 'Espèces'],
    ZAR: ['Instant EFT', 'Capitec Pay', 'Virement bancaire', 'Espèces']
  },
  otherMethods: ['M-Pesa', 'Multicaixa Express', 'Pix', 'Nequi', 'Yape', 'UPI', 'WeChat Pay / Alipay', 'PayNow', 'GCash', 'PayPay'],
  formatAmount: function (amount, code) {
    code = code || 'FCFA';
    var cfg = this.currencies[code] || { symbol: code, position: 'after', decimals: 2, sep: '\u00a0', dec: ',' };
    var parts = Number(amount || 0).toFixed(cfg.decimals).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, cfg.sep);
    var num = parts.join(cfg.dec);
    return cfg.position === 'before' ? cfg.symbol + num : num + '\u00a0' + cfg.symbol;
  },
  getFeedbackWhatsAppUrl: function (assocName) {
    var msg = 'Bonjour, je suis administrateur de "' + (assocName || '') + '" et voici mon avis sur l’application : ';
    return 'https://wa.me/' + this.supportWhatsApp + '?text=' + encodeURIComponent(msg);
  }
};
