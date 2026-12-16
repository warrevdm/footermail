/* The exported signature is ordinary email HTML with inline styles and absolute image URLs. */
(() => {
  "use strict";

  const shop = Object.freeze({
    name: "Aerts Action Bike",
    email: "info@aertsactionbike.be",
    phone: "03 666 97 01",
    street: "Kapellensteenweg 394",
    town: "2920 Kalmthout",
    website: "https://www.aertsactionbike.be/"
  });
  const rawAssets = "https://raw.githubusercontent.com/warrevdm/footermail/main/assets/";
  const font = "font-family:Arial,Helvetica,sans-serif;";
  const bodyType = font + "font-size:12pt;line-height:16.5pt;mso-line-height-rule:at-least;";
  const linkStyle = bodyType + "color:#295c30;text-decoration:underline;";
  const layout = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
  const zero = "margin:0;padding:0;";
  // The PNGs are Mailchimp's 96px Social Follow icons.
  const socialLinks = [
    { label: "Facebook", icon: "facebook.png", url: "https://www.facebook.com/aertsactionbike" },
    { label: "Instagram", icon: "instagram.png", url: "https://www.instagram.com/aertsactionbike/" },
    { label: "LinkedIn", icon: "linkedin.png", url: "https://www.linkedin.com/company/93168017/" }
  ];
  const confidentialityNotice = "* Dit e-mailbericht en alle documenten die ermee verzonden worden, "
    + "zijn vertrouwelijk en uitsluitend voor gebruik door de persoon of de onderneming waaraan ze geadresseerd zijn. "
    + "Indien deze e-mail verkeerdelijk bij u terechtkomt, gelieve de afzender te verwittigen "
    + "en deze bestanden van uw computer te verwijderen.";
  const winterTitle = "Een korte winterstop.";
  const greeting = "Fijne feestdagen en een mooi fietsjaar!";
  const closure = [
    "Donderdag 24 december 2026 sluiten we om 14.00 uur.",
    "Van 25 december tot en met 4 januari is de winkel gesloten.",
    "Dinsdag 5 januari 2027 zijn we weer open."
  ];

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[ch]);
  }

  function localDay(now = new Date()) {
    const format = new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit"
    });
    const date = Object.fromEntries(format.formatToParts(now).map(part => [part.type, part.value]));
    return [date.year, date.month, date.day].join("-");
  }

  function telephone(value) {
    let number = value.trim().replace(/^(?:\+32|0032)\s*\(0\)/, "+32");
    if (!/^\+?[\d\s()./-]+$/.test(number)) return "";
    number = number.replace(/[\s()./-]/g, "").replace(/^00/, "+");
    if (/^0[1-9]\d{7,8}$/.test(number)) number = "+32" + number.slice(1);
    return /^\+?\d{5,15}$/.test(number) ? number : "";
  }

  function publicAssets() {
    return location.protocol === "https:" && location.hostname === "warrevdm.github.io"
      ? new URL("./assets/", location.href).href : rawAssets;
  }

  function socialButtons(assets) {
    const cells = socialLinks.map(({ label, icon, url }) =>
      '<td style="padding:0 8px 0 0;"><a href="' + url + '" title="' + label + '" style="display:block;text-decoration:none;">'
      + '<img src="' + escapeText(assets + icon) + '" alt="' + label + '" width="28" height="28" border="0" '
      + 'style="display:block;width:28px;height:28px;border:0;"></a></td>'
    ).join("");
    return '<table ' + layout + ' style="border-collapse:collapse;"><tr>' + cells + '</tr></table>';
  }

  function seasonalBlock(assets) {
    const text = bodyType + "color:#243b2b;";
    return '<table ' + layout + ' width="100%" style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;">'
      + '<tr><td valign="middle" bgcolor="#133428" style="background-color:#133428;padding:9px 6px 9px 14px;">'
      + '<p style="' + zero + bodyType + 'color:#ffffff;font-weight:700;">' + winterTitle + '</p></td>'
      + '<td width="80" align="right" valign="bottom" bgcolor="#133428" style="width:80px;padding:0;background-color:#133428;line-height:0;">'
      + '<img src="' + escapeText(assets + "winterwiel.png") + '" alt="" role="presentation" width="80" height="89" '
      + 'style="display:block;width:80px;max-width:100%;height:auto;border:0;"></td></tr>'
      + '<tr><td colspan="2" bgcolor="#f0f4e9" style="border-left:4px solid #65b32e;background-color:#f0f4e9;padding:12px 14px;overflow-wrap:anywhere;">'
      + '<p style="' + zero + bodyType + 'color:#173b28;font-weight:700;margin-bottom:5px;">' + greeting + '</p>'
      + '<p style="' + zero + text + '">Donderdag 24 december 2026 sluiten we om <strong>14.00&nbsp;uur</strong>.</p>'
      + '<p style="' + zero + text + '">' + closure[1] + '</p>'
      + '<p style="' + zero + text + '"><strong>Dinsdag 5 januari 2027</strong> zijn we weer open.</p>'
      + '</td></tr></table>';
  }

  function render(profile, season, assets = publicAssets()) {
    const name = escapeText(profile.name || "Jouw naam");
    const role = profile.role ? escapeText(profile.role) + " · " : "";
    const email = escapeText(profile.email);
    const mailto = "mailto:" + encodeURIComponent(profile.email).replace(/%40/g, "@");
    const phone = telephone(profile.phone);
    const contact = [];
    if (profile.email) contact.push('<a href="' + escapeText(mailto) + '" style="' + linkStyle + 'word-break:break-all;">' + email + '</a>');
    if (profile.phone) contact.push(phone ? '<a href="tel:' + phone + '" style="' + linkStyle + 'display:inline-block;max-width:100%;">' + escapeText(profile.phone) + '</a>' : escapeText(profile.phone));
    const base = bodyType + "color:#26352c;";
    return '<table lang="nl-BE" ' + layout + ' width="600" style="width:600px;max-width:100%;table-layout:fixed;border-collapse:collapse;text-align:left;' + base + '">'
      + '<tr><td style="' + base + 'padding:0 0 12px;">Sportieve groeten,</td></tr>'
      + '<tr><td align="left" style="padding:3px 0 2px;font-size:0;line-height:0;">'
      + '<a href="' + shop.website + '" style="display:inline-block;max-width:100%;vertical-align:top;">'
      + '<img src="' + escapeText(assets + "aerts-logo.png") + '" alt="Aerts Action Bike" width="156" height="60" '
      + 'style="display:block;width:156px;max-width:100%;height:auto;border:0;"></a></td></tr>'
      + '<tr><td align="left" style="word-break:break-word;overflow-wrap:anywhere;">'
      + '<p style="' + zero + bodyType + 'font-weight:700;color:#14372a;">' + name + '</p>'
      + '<p style="' + zero + base + 'color:#52634f;">' + role + shop.name + '</p></td></tr>'
      + '<tr><td style="' + base + 'padding:12px 0 0;overflow-wrap:anywhere;">'
      + (contact.length ? '<p style="' + zero + base + '">' + contact.join(' <span style="color:#70806f;"> · </span> ') + '</p>' : '')
      + '<p style="' + zero + base + '">' + shop.street + ', ' + shop.town + '</p>'
      + '<p style="' + zero + base + '"><a href="' + shop.website + '" style="' + linkStyle + '">www.aertsactionbike.be</a></p></td></tr>'
      + '<tr><td style="padding:10px 0 0;">' + socialButtons(assets) + '</td></tr>'
      + (season ? '<tr><td style="padding:13px 0 0;">' + seasonalBlock(assets) + '</td></tr>' : '')
      + '<tr><td style="padding:12px 0 0;"><p style="' + zero + font
      + 'font-size:9pt;line-height:17px;mso-line-height-rule:at-least;font-style:italic;color:#566359;">'
      + escapeText(confidentialityNotice) + '</p></td></tr>'
      + '</table>';
  }

  function plain(profile, season) {
    const lines = ["Sportieve groeten,", "", profile.name || "Jouw naam",
      [profile.role, shop.name].filter(Boolean).join(" · "),
      [profile.email, profile.phone].filter(Boolean).join(" · "),
      shop.street + ", " + shop.town, shop.website];
    lines.push("", ...socialLinks.map(({ label, url }) => label + " · " + url));
    if (season) lines.push("", winterTitle, greeting, ...closure);
    lines.push("", confidentialityNotice);
    return lines.join("\n");
  }

  function documentFor(profile, season) {
    return '<!doctype html>\n<html lang="nl-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>Handtekening · ' + escapeText(profile.name) + '</title></head><body style="margin:12px;">'
      + render(profile, season) + '</body></html>\n';
  }

  window.AertsSignature = Object.freeze({ shop, localDay, telephone, render, plain, documentFor });
})();
