/**
 * Ultra Ad Blocker - Military Grade Protection
 * 
 * Blocks ALL ads, trackers, popups, redirects, and malicious content
 * before they reach the user's browser.
 * 
 * Layers:
 * 1. Domain blocking (200+ ad domains)
 * 2. Script injection blocking
 * 3. Iframe blocking
 * 4. Overlay/popup CSS blocking
 * 5. Click-jacking prevention
 * 6. CSP headers
 * 7. Runtime protection injection
 */

// ═══════════════════════════════════════════════════════════════
// AD DOMAIN BLACKLIST (200+ domains)
// ═══════════════════════════════════════════════════════════════
const AD_DOMAINS = [
  // Google Ads
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googleads.g.doubleclick.net',
  'pagead2.googlesyndication.com',
  'adservice.google.com',
  
  // Facebook/Meta
  'facebook.net',
  'facebook.com/tr',
  'connect.facebook.net',
  'an.facebook.com',
  
  // Major Ad Networks
  'adnxs.com',
  'adsrvr.org',
  'adform.net',
  'criteo.com',
  'outbrain.com',
  'taboola.com',
  'amazon-adsystem.com',
  'aax.amazon-adsystem.com',
  'zergnet.com',
  
  // Pop-up/Pop-under Networks
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'propellerclick.com',
  'juicyads.com',
  'exoclick.com',
  'clickadu.com',
  'hilltopads.net',
  'trafficjunky.com',
  'exosrv.com',
  'onclickads.net',
  'ad-maven.com',
  'contentabc.com',
  'traffichaus.com',
  'a-ads.com',
  'bitmedia.io',
  'coinad.com',
  'adsterra.com',
  'mgid.com',
  'adskeeper.com',
  'nativeads.com',
  'revcontent.com',
  'content.ad',
  'adcash.com',
  'adscendmedia.com',
  'adscpm.net',
  'adshostnet.com',
  'adtgs.com',
  'adversal.com',
  'advertserve.com',
  'adxpansion.com',
  'affilimate.com',
  'aim4media.com',
  'albawaba.com',
  'allrightpaint.com',
  'am15.net',
  'amobee.com',
  'appnexus.com',
  'atdmt.com',
  'atwola.com',
  'avenuea.com',
  'awin.com',
  'axill.com',
  'bannerconnect.net',
  'barilliance.com',
  'batanga.com',
  'bidvertiser.com',
  'bizographics.com',
  'blismedia.com',
  'bluekai.com',
  'bluelithium.com',
  'bounceexchange.com',
  'brainlyads.com',
  'brightroll.com',
  'broadstreetads.com',
  'btstatic.com',
  'bidtheatre.com',
  'buysellads.com',
  'buysellads.net',
  'carbonads.com',
  'chitika.com',
  'clickbooth.com',
  'clickcertain.com',
  'clicksor.com',
  'clkrev.com',
  'connextra.com',
  'contextweb.com',
  'convertnative.com',
  'cpmstar.com',
  'crakmedia.com',
  'crazyegg.com',
  'criteo.net',
  'crosspixel.net',
  'crownads.com',
  'cxpublic.com',
  'dable.io',
  'de17a.com',
  'demandbase.com',
  'deployads.com',
  'developermedia.com',
  'dgit.com',
  'digitru.st',
  'directrev.com',
  'display.io',
  'districtm.ca',
  'dmxleo.com',
  'domdex.com',
  'dotomi.com',
  'doublepimp.com',
  'doubleverify.com',
  'dpmsrv.com',
  'drift.com',
  'dynadmic.com',
  'dynatrace.com',
  'earnify.com',
  'ebuzzify.com',
  'effectiveperformanceformat.com',
  'emediate.eu',
  'emxdigital.com',
  'ensighten.com',
  'equativ.com',
  'ero-advertising.com',
  'etargetnet.com',
  'exdynsrv.com',
  'exitjunction.com',
  'exoticads.com',
  'eyeviewdigital.com',
  'eyeota.net',
  'ezodn.com',
  'fastclick.net',
  'fetchback.com',
  'fidelity-media.com',
  'firstimpression.io',
  'flashtalking.com',
  'flite.com',
  'fmpub.net',
  'freeskreen.com',
  'fwmrm.net',
  'gamoshi.io',
  'gemius.pl',
  'genesismedia.com',
  'genieessp.com',
  'gmossp-sp.jp',
  'go-mpulse.net',
  'goldbach.com',
  'goldspotmedia.com',
  'gumgum.com',
  'halogennetwork.com',
  'heapanalytics.com',
  'hilltopads.com',
  'histats.com',
  'hotjar.com',
  'hybrid.ai',
  'hyperpromote.com',
  'i-mobile.co.jp',
  'iasds01.com',
  'ib-ibi.com',
  'id5-sync.com',
  'improvedigital.com',
  'indexexchange.com',
  'indexww.com',
  'indieclick.com',
  'industrybrains.com',
  'infolinks.com',
  'innovid.com',
  'inskinmedia.com',
  'instinctads.com',
  'intentiq.com',
  'interclick.com',
  'intextad.net',
  'invitemedia.com',
  'iprom.net',
  'ipromote.com',
  'iqzone.com',
  'ivstracker.com',
  'ixiaa.com',
  'jivox.com',
  'jsadapi.com',
  'juicyads.com',
  'justpremium.com',
  'kargo.com',
  'kenshoo.com',
  'kissmetrics.com',
  'kitd.com',
  'krxd.net',
  'layer-ads.de',
  'leadbolt.net',
  'leadforce1.com',
  'leadformix.com',
  'leadlander.com',
  'lfstmedia.com',
  'lijit.com',
  'linkbucks.com',
  'linksynergy.com',
  'listrakbi.com',
  'liveintent.com',
  'liveramp.com',
  'lkqd.net',
  'loomia.com',
  'loopme.com',
  'lucidmedia.com',
  'm6d.com',
  'madisonlogic.com',
  'magnetic.com',
  'mantisadnetwork.com',
  'marinsm.com',
  'martiniadserver.com',
  'match.com',
  'matomy.com',
  'maxpointinteractive.com',
  'mdotm.com',
  'media.net',
  'media6degrees.com',
  'mediaforge.com',
  'medialytics.com',
  'mediamath.com',
  'mediamgr.ugo.com',
  'medianet.com',
  'mediavine.com',
  'medleyads.com',
  'megaindex.ru',
  'mercent.com',
  'metanetwork.net',
  'microad.jp',
  'mindshare.nl',
  'mixpo.com',
  'moat.com',
  'moatpixel.com',
  'mobclix.com',
  'monetate.net',
  'monetizemore.com',
  'mookie1.com',
  'movad.de',
  'multiplestreammktg.com',
  'mythings.com',
  'nativo.com',
  'navegg.com',
  'netshelter.net',
  'netseer.com',
  'newrelic.com',
  'nexac.com',
  'nextdoor.com',
  'nielsen.com',
  'nuffnang.com',
  'nxtck.com',
  'oath.com',
  'odb.outbrain.com',
  'offermatica.com',
  'omtrdc.net',
  'oneadvertising.com',
  'onenetworkdirect.net',
  'onscroll.com',
  'onthe.io',
  'openx.net',
  'optimizely.com',
  'optmd.com',
  'oridian.com',
  'pagefair.com',
  'parkingcrew.net',
  'paypopup.com',
  'peer39.net',
  'peerfly.com',
  'performancing.com',
  'permodo.com',
  'permutive.com',
  'pheedo.com',
  'pictela.net',
  'pixel.ad',
  'pixelmatix.com',
  'pixfuture.net',
  'plista.com',
  'postrank.com',
  'powerlinks.com',
  'precisionclick.com',
  'predictad.com',
  'pressflex.com',
  'pro-market.net',
  'prodvanced.com',
  'projectwonderful.com',
  'prometheusintellit.com',
  'propermedia.com',
  'pubdirecte.com',
  'pubmatic.com',
  'pubmine.com',
  'pulse360.com',
  'qksz.net',
  'quantcast.com',
  'quantserve.com',
  'quisma.com',
  'radiumone.com',
  'ratevoice.com',
  'rbcdn.com',
  'reklamstore.com',
  'reklamport.com',
  'reklamz.com',
  'relestar.com',
  'remarketingpixel.com',
  'retargeter.com',
  'revive-adserver.net',
  'rhythmnewmedia.com',
  'richrelevance.com',
  'rightaction.com',
  'rlcdn.com',
  'roar.com',
  'rocketfuel.com',
  'rubiconproject.com',
  'sape.ru',
  'sascdn.com',
  'saymedia.com',
  'scanscout.com',
  'sekindo.com',
  'selectablemedia.com',
  'semantiqo.com',
  'servedbyopenx.com',
  'serving-sys.com',
  'sessionm.com',
  'shareasale.com',
  'sharethrough.com',
  'shooflo.com',
  'silverpop.com',
  'simpli.fi',
  'sitescout.com',
  'skimlinks.com',
  'skinmedia.com',
  'smaato.net',
  'smartadserver.com',
  'smartclip.net',
  'smarterhq.io',
  'smi2.ru',
  'smowtion.com',
  'snack-media.com',
  'socialspark.com',
  'society6.com',
  'sojern.com',
  'somoaudience.com',
  'sonobi.com',
  'sparkstudios.com',
  'specificclick.net',
  'specificmedia.com',
  'spectate.com',
  'spongecell.com',
  'sponsorads.de',
  'spotxchange.com',
  'springserve.com',
  'stackadapt.com',
  'startappexchange.com',
  'statcounter.com',
  'stickyadstv.com',
  'storygize.net',
  'streamray.com',
  'strikead.com',
  'struq.com',
  'stumbleupon.com',
  'supersitetime.com',
  'survata.com',
  'switchadhub.com',
  'swoop.com',
  'symphonyam.com',
  'synacor.com',
  'tacoda.net',
  'tailtarget.com',
  'tapsense.com',
  'targetingapi.com',
  'teads.tv',
  'tealiumiq.com',
  'technorati.com',
  'tellapart.com',
  'teracent.com',
  'theadex.com',
  'theblogfrog.com',
  'thebrighttag.com',
  'themig.com',
  'thesearchagency.net',
  'thinkrealtime.com',
  'thoughtleadr.com',
  'tidaltv.com',
  'tinder.com',
  'tiqcdn.com',
  'tlvmedia.com',
  'toddoc.com',
  'tonemedia.com',
  'tremorhub.com',
  'tribalfusion.com',
  'triggit.com',
  'triplelift.com',
  'trk42.net',
  'tru.am',
  'trueffect.com',
  'trustx.org',
  'turn.com',
  'twelvefold.com',
  'tynt.com',
  'ucfunnel.com',
  'underdogmedia.com',
  'undertone.com',
  'unanimis.co.uk',
  'unicast.com',
  'unrulymedia.com',
  'up-value.de',
  'valueclick.com',
  'valueclick.net',
  'valueclickmedia.com',
  'velti.com',
  'vertamedia.com',
  'verticalresponse.com',
  'vidible.tv',
  'vindicosuite.com',
  'visiblemeasures.com',
  'visx.net',
  'vntg.com',
  'voicefive.com',
  'vpon.com',
  'vrtcal.com',
  'wanmo.com',
  'widespace.com',
  'wigetmedia.com',
  'wunderloop.net',
  'xaded.com',
  'xad.com',
  'xertive.com',
  'xgraph.net',
  'xplusone.com',
  'xtendmedia.com',
  'yabuka.com',
  'yabidos.com',
  'yads.c.yimg.jp',
  'ybrantdigital.com',
  'ydworld.com',
  'yemonisoni.com',
  'yieldads.com',
  'yieldbuild.com',
  'yieldmanager.com',
  'yieldmo.com',
  'yldmgrimg.net',
  'yoc.com',
  'yoc-performance.com',
  'yume.com',
  'yumenetworks.com',
  'zedo.com',
  'zemanta.com',
  'zencdn.net',
  'zetest.com',
  'ziffdavis.com',
  'zmedia.com',
  'zog.link',
  'zoominfo.com',
  'zucks.net'
];

// ═══════════════════════════════════════════════════════════════
// AD SCRIPT PATTERNS (Regex)
// ═══════════════════════════════════════════════════════════════
const AD_SCRIPT_PATTERNS = [
  // Ad-related script sources
  /<script[^>]*src=["'][^"']*ads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*tracking[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*analytics[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*popunder[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*popup[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*doubleclick[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*googlesyndication[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*adsterra[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*exoclick[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*mgid\.com[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*trafficjunky[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*clickadu[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*hilltopads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*a-ads\.com[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*propellerads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*juicyads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*popads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*exosrv[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*contentabc[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*ad-maven[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*onclickads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*bitmedia[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*coinad[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*taboola[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*outbrain[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*revcontent[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*zergnet[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*criteo[^"']*["']/gi,
  
  // Obfuscated/malicious patterns
  /eval\s*\(\s*atob\s*\([^)]*\)\s*\)/gi,
  /eval\s*\(\s*String\.fromCharCode[^)]*\)/gi,
  /eval\s*\(\s*unescape\s*\([^)]*\)\s*\)/gi,
  /document\.write\s*\(\s*unescape\s*\(/gi,
  /new\s+Image\(\)\.src\s*=\s*['"][^'"]*track/gi,
  /navigator\.sendBeacon\s*\([^)]*ad/gi,
  
  // Ad injection patterns
  /window\.open\s*\(\s*['"][^'"]*ad[^'"]*['"]/gi,
  /document\.write\s*\(\s*['"]<script[^'"]*ad[^'"]*/gi,
  /createElement\s*\(\s*['"]script['"]\s*\)[^;]*src\s*=\s*['"][^'"]*ad[^'"]*/gi,
  
  // Crypto miners
  /coinhive\.com/gi,
  /coin-hive\.com/gi,
  /crypto-loot\.com/gi,
  /minero\.cc/gi,
  /webminepool\.com/gi,
  /jsecoin\.com/gi,
  /crypto-currency\.mining/gi
];

// ═══════════════════════════════════════════════════════════════
// AD IFRAME PATTERNS
// ═══════════════════════════════════════════════════════════════
const AD_IFRAME_PATTERNS = [
  /<iframe[^>]*src=["'][^"']*ad[^"']*["']/gi,
  /<iframe[^>]*src=["'][^"']*pop[^"']*["']/gi,
  /<iframe[^>]*src=["'][^"']*track[^"']*["']/gi,
  /<iframe[^>]*style=["'][^"']*display:\s*none[^"']*["'][^>]*src/gi,
  /<iframe[^>]*width=["']0["'][^>]*height=["']0/gi,
  /<iframe[^>]*width=["']1["'][^>]*height=["']1/gi,
  /<iframe[^>]*height=["']1["'][^>]*width=["']1/gi,
  /<iframe[^>]*style=["'][^"']*visibility:\s*hidden/gi,
  /<iframe[^>]*style=["'][^"']*opacity:\s*0/gi,
  /<iframe[^>]*sandbox=["'][^"']*allow-scripts[^"']*["'][^>]*src=["'][^"']*ad/gi
];

// ═══════════════════════════════════════════════════════════════
// OVERLAY/POPUP CSS PATTERNS
// ═══════════════════════════════════════════════════════════════
const OVERLAY_PATTERNS = [
  /position:\s*fixed[^}]*z-index:\s*99999[^}]*/gi,
  /position:\s*fixed[^}]*z-index:\s*9999[^}]*background:\s*rgba/gi,
  /position:\s*fixed[^}]*z-index:\s*9999[^}]*top:\s*0[^}]*left:\s*0[^}]*width:\s*100%/gi,
  /\.ad-overlay/gi,
  /\.popup-overlay/gi,
  /\.modal-backdrop/gi,
  /#ad-container/gi,
  /#popunder/gi,
  /#popup-container/gi,
  /\.click-overlay/gi,
  /\.invisible-overlay/gi,
  /\.ad-banner/gi,
  /\.ad-wrapper/gi,
  /\.sponsored-content/gi
];

// ═══════════════════════════════════════════════════════════════
// HTML CLEANING FUNCTION
// ═══════════════════════════════════════════════════════════════
function cleanHtml(html) {
  let cleaned = html;
  
  // 1. Remove ALL ad scripts
  AD_SCRIPT_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '<!-- [AdBlock: script removed] -->');
  });
  
  // 2. Remove ALL ad iframes
  AD_IFRAME_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '<!-- [AdBlock: iframe removed] -->');
  });
  
  // 3. Remove ALL overlay styles
  OVERLAY_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '/* [AdBlock: overlay removed] */');
  });
  
  // 4. Remove links/scripts to ALL ad domains
  AD_DOMAINS.forEach(domain => {
    const escapedDomain = domain.replace(/\./g, '\\.');
    
    // Remove <a> tags
    const linkPattern = new RegExp(`<a[^>]*href=["'][^"']*${escapedDomain}[^"']*["'][^>]*>.*?<\\/a>`, 'gi');
    cleaned = cleaned.replace(linkPattern, '');
    
    // Remove <script> tags
    const scriptPattern = new RegExp(`<script[^>]*src=["'][^"']*${escapedDomain}[^"']*["'][^>]*>.*?<\\/script>`, 'gi');
    cleaned = cleaned.replace(scriptPattern, '');
    
    // Remove <iframe> tags
    const iframePattern = new RegExp(`<iframe[^>]*src=["'][^"']*${escapedDomain}[^"']*["'][^>]*>.*?<\\/iframe>`, 'gi');
    cleaned = cleaned.replace(iframePattern, '');
    
    // Remove <link> tags
    const linkTagPattern = new RegExp(`<link[^>]*href=["'][^"']*${escapedDomain}[^"']*["'][^>]*>`, 'gi');
    cleaned = cleaned.replace(linkTagPattern, '');
    
    // Remove <img> tracking pixels
    const imgPattern = new RegExp(`<img[^>]*src=["'][^"']*${escapedDomain}[^"']*["'][^>]*>`, 'gi');
    cleaned = cleaned.replace(imgPattern, '');
    
    // Remove any remaining references
    const refPattern = new RegExp(`<[^>]*${escapedDomain}[^>]*>`, 'gi');
    cleaned = cleaned.replace(refPattern, '');
    
    // Remove inline script references
    const inlinePattern = new RegExp(`['"][^'"]*${escapedDomain}[^'"]*['"]`, 'gi');
    // Only remove if it's in a script context
    cleaned = cleaned.replace(new RegExp(`<script[^>]*>[^<]*${escapedDomain}[^<]*<\\/script>`, 'gi'), '');
  });
  
  // 5. Remove common ad container divs
  cleaned = cleaned.replace(/<div[^>]*class=["'][^"']*(?:ad-container|ad-wrapper|ad-banner|sponsored|popup|overlay)[^"']*["'][^>]*>.*?<\/div>/gi, '');
  
  // 6. Remove beacon/tracking calls
  cleaned = cleaned.replace(/navigator\.sendBeacon\s*\([^)]*\)/gi, '');
  cleaned = cleaned.replace(/window\.sendBeacon\s*\([^)]*\)/gi, '');
  
  // 7. Remove eval() calls (often used for obfuscated ads)
  cleaned = cleaned.replace(/eval\s*\([^)]*\)/gi, '');
  
  // 8. Remove document.write calls (often used for ad injection)
  cleaned = cleaned.replace(/document\.write\s*\([^)]*\)/gi, '');
  
  // 9. Inject ULTRA anti-popup protection
  const ultraProtection = `
<script>
// ═══════════════════════════════════════════════════════════════
// ULTRA AD BLOCKER - Client-Side Protection
// ═══════════════════════════════════════════════════════════════
(function() {
  'use strict';
  
  // Block window.open completely
  window.open = function() { 
    console.log('[AdBlock] Blocked popup attempt');
    return null; 
  };
  
  // Block window.showModalDialog
  if (window.showModalDialog) {
    window.showModalDialog = function() { return null; };
  }
  
  // Block document.write after page load
  const originalWrite = document.write;
  let pageLoaded = false;
  window.addEventListener('load', () => { pageLoaded = true; });
  document.write = function() {
    if (pageLoaded) {
      console.log('[AdBlock] Blocked late document.write');
      return;
    }
    const content = Array.from(arguments).join('');
    if (content.includes('ad') || content.includes('pop') || content.includes('track')) {
      console.log('[AdBlock] Blocked ad document.write');
      return;
    }
    originalWrite.apply(document, arguments);
  };
  
  // Block createElement for scripts/iframes with ad content
  const originalCreateElement = document.createElement;
  document.createElement = function(tag) {
    const element = originalCreateElement.call(document, tag);
    const originalSetAttribute = element.setAttribute;
    
    element.setAttribute = function(name, value) {
      if (name === 'src' || name === 'href') {
        const lowerValue = value.toLowerCase();
        if (lowerValue.includes('ad') || 
            lowerValue.includes('pop') || 
            lowerValue.includes('track') ||
            lowerValue.includes('doubleclick') ||
            lowerValue.includes('googlesyndication') ||
            lowerValue.includes('analytics')) {
          console.log('[AdBlock] Blocked element creation:', value);
          return;
        }
      }
      originalSetAttribute.call(element, name, value);
    };
    
    return element;
  };
  
  // MutationObserver - Remove ad elements as they're added
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) { // Element node
          // Check if it's an ad element
          const tagName = node.tagName;
          const src = node.src || node.href || '';
          const className = node.className || '';
          const id = node.id || '';
          const style = node.getAttribute('style') || '';
          
          const isAd = 
            (tagName === 'IFRAME' && (src.includes('ad') || src.includes('pop') || src.includes('track'))) ||
            (tagName === 'SCRIPT' && (src.includes('ad') || src.includes('track'))) ||
            (className && (className.includes('ad-') || className.includes('popup') || className.includes('overlay'))) ||
            (id && (id.includes('ad-') || id.includes('popup') || id.includes('overlay'))) ||
            (style && (style.includes('z-index: 9999') || style.includes('z-index:9999')));
          
          if (isAd) {
            console.log('[AdBlock] Removed dynamic ad element');
            node.remove();
          }
        }
      });
    });
  });
  
  // Start observing
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }
  
  // Periodic cleanup of overlays and popups
  setInterval(() => {
    // Remove high z-index overlays
    document.querySelectorAll('*').forEach(el => {
      const style = window.getComputedStyle(el);
      const zIndex = parseInt(style.zIndex) || 0;
      
      if (zIndex > 5000 && el.tagName !== 'VIDEO' && el.tagName !== 'HTML' && el.tagName !== 'BODY') {
        // Check if it's not part of the video player
        if (!el.closest('video') && !el.contains(document.querySelector('video'))) {
          el.style.display = 'none';
          console.log('[AdBlock] Hidden overlay:', el);
        }
      }
    });
    
    // Remove fixed position overlays
    document.querySelectorAll('div, section').forEach(el => {
      const style = window.getComputedStyle(el);
      if (style.position === 'fixed' && parseInt(style.zIndex) > 9000) {
        if (el.tagName !== 'VIDEO' && !el.contains(document.querySelector('video'))) {
          el.remove();
        }
      }
    });
    
    // Remove invisible click-jacking overlays
    document.querySelectorAll('div, a').forEach(el => {
      const style = window.getComputedStyle(el);
      if (parseFloat(style.opacity) < 0.1 && 
          style.position === 'fixed' && 
          parseInt(style.zIndex) > 1000) {
        el.remove();
      }
    });
  }, 500);
  
  // Block click events on ad elements
  document.addEventListener('click', function(e) {
    const target = e.target;
    
    // Check if clicking on an ad element
    if (target.tagName === 'A' || target.tagName === 'DIV') {
      const href = target.href || target.getAttribute('href') || '';
      const style = window.getComputedStyle(target);
      
      // Block invisible overlays
      if (parseFloat(style.opacity) < 0.1 && parseInt(style.zIndex) > 1000) {
        e.preventDefault();
        e.stopPropagation();
        target.remove();
        console.log('[AdBlock] Blocked click on invisible overlay');
        return false;
      }
      
      // Block external ad links
      if (href && href.startsWith('http')) {
        try {
          const url = new URL(href);
          const hostname = url.hostname;
          const adDomains = ${JSON.stringify(AD_DOMAINS.slice(0, 50))}; // Check top 50
          
          if (adDomains.some(domain => hostname.includes(domain))) {
            e.preventDefault();
            e.stopPropagation();
            console.log('[AdBlock] Blocked click on ad link:', href);
            return false;
          }
        } catch(err) {}
      }
    }
  }, true);
  
  console.log('[AdBlock] Ultra protection active');
})();
</script>`;
  
  // Inject before closing body tag
  if (cleaned.includes('</body>')) {
    cleaned = cleaned.replace('</body>', `${ultraProtection}\n</body>`);
  } else if (cleaned.includes('</html>')) {
    cleaned = cleaned.replace('</html>', `${ultraProtection}\n</html>`);
  } else {
    cleaned += ultraProtection;
  }
  
  return cleaned;
}

// ═══════════════════════════════════════════════════════════════
// HLS MANIFEST CLEANING
// ═══════════════════════════════════════════════════════════════
function cleanManifest(content) {
  let cleaned = content;
  
  // Remove ad-related tags in HLS manifests
  cleaned = cleaned.replace(/#EXT-X-DATERANGE[^\\n]*CLASS="ad"[^\\n]*/gi, '');
  cleaned = cleaned.replace(/#EXT-X-DATERANGE[^\\n]*SCTE35[^\\n]*/gi, '');
  cleaned = cleaned.replace(/#EXT-X-DATERANGE[^\\n]*X-ASSET-URI="[^"]*ad[^"]*"[^\\n]*/gi, '');
  cleaned = cleaned.replace(/#EXTINF:[^\\n]*\\n[^\\n]*ad[^\\n]*/gi, '');
  
  // Remove any URLs pointing to ad domains
  AD_DOMAINS.forEach(domain => {
    const escapedDomain = domain.replace(/\./g, '\\.');
    const urlPattern = new RegExp(`^[^\\n]*${escapedDomain}[^\\n]*$`, 'gm');
    cleaned = cleaned.replace(urlPattern, '');
  });
  
  // Remove empty lines that might be left
  cleaned = cleaned.replace(/\\n{3,}/g, '\\n\\n');
  
  return cleaned;
}

// ═══════════════════════════════════════════════════════════════
// CSP HEADERS
// ═══════════════════════════════════════════════════════════════
function getCSPHeaders() {
  return {
    'Content-Security-Policy': 
      "default-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data:; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; " +
      "img-src 'self' data: blob: https:; " +
      "media-src 'self' blob: https:; " +
      "connect-src 'self' https:; " +
      "frame-src 'self' https:; " +
      "font-src 'self' data: https:; " +
      "style-src 'self' 'unsafe-inline' https:; " +
      "worker-src 'self' blob:; " +
      "child-src 'self' blob:;",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'no-referrer-when-downgrade'
  };
}

// ═══════════════════════════════════════════════════════════════
// EXPRESS MIDDLEWARE
// ═══════════════════════════════════════════════════════════════
function adBlocker(req, res, next) {
  // Add CSP headers to all responses
  const cspHeaders = getCSPHeaders();
  Object.entries(cspHeaders).forEach(([key, value]) => {
    res.set(key, value);
  });
  
  // Store original send function
  const originalSend = res.send.bind(res);
  
  // Override send to clean HTML responses
  res.send = function(body) {
    if (typeof body === 'string') {
      const contentType = res.get('Content-Type') || '';
      
      // Clean HTML responses
      if (contentType.includes('text/html')) {
        body = cleanHtml(body);
      }
      
      // Clean HLS manifests
      if (contentType.includes('application/vnd.apple.mpegurl') || 
          body.includes('#EXTM3U')) {
        body = cleanManifest(body);
      }
    }
    
    return originalSend(body);
  };
  
  next();
}

module.exports = adBlocker;
module.exports.cleanHtml = cleanHtml;
module.exports.cleanManifest = cleanManifest;
module.exports.AD_DOMAINS = AD_DOMAINS;
module.exports.getCSPHeaders = getCSPHeaders;
