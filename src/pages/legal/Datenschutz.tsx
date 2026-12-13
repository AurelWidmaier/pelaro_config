import { Link } from 'react-router-dom'
import { Seo } from '../../components/Seo'
import { LEGAL } from '../../config/legal'
import { openConsentSettings } from '../../lib/analytics'
import { PAGES } from '../../seo/pages'
import styles from './Legal.module.css'

export function Datenschutz() {
  return (
    <div className={`container ${styles.page}`}>
      <Seo meta={PAGES.datenschutz} />
      <span className="eyebrow">Rechtliches</span>
      <h1 className={styles.title}>Datenschutzerklärung</h1>

      <p>
        Hier erfährst du, welche Daten beim Besuch von Pelaro verarbeitet werden, wozu und welche Rechte du hast. Kurz
        gesagt: Wir brauchen keine Anmeldung und zählen Besuche nur in unserer eigenen Datenbank – ohne IP-Adresse und
        ohne dich wiederzuerkennen, solange du nicht zustimmst. Zur Finanzierung binden wir Werbung von Google ein; über
        Cookies und personalisierte Anzeigen entscheidest du dabei selbst (Abschnitt 10).
      </p>

      <ul className={styles.toc}>
        <li><a href="#verantwortlicher">Verantwortlicher</a></li>
        <li><a href="#hosting">Hosting und Server-Logfiles</a></li>
        <li><a href="#bilder">Produktbilder (Cloudflare R2)</a></li>
        <li><a href="#statistik">Besuchs- und Nutzungsstatistik, Einwilligung</a></li>
        <li><a href="#konfigurator">Konfigurator und PDF-Export</a></li>
        <li><a href="#fragen">Fragen und Feedback an uns</a></li>
        <li><a href="#newsletter">Newsletter</a></li>
        <li><a href="#youtube">YouTube-Videos</a></li>
        <li><a href="#affiliate">Affiliate-Links und Händler</a></li>
        <li><a href="#werbung">Werbung (Google AdSense)</a></li>
        <li><a href="#schriften">Schriftarten</a></li>
        <li><a href="#rechte">Deine Rechte</a></li>
      </ul>

      <h2 id="verantwortlicher">1. Verantwortlicher</h2>
      <address className={styles.address}>
        {LEGAL.name} · {LEGAL.businessName}
        <br />
        {LEGAL.street}, {LEGAL.city}
        <br />
        E-Mail: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
      </address>
      <p>
        Ein Datenschutzbeauftragter ist nicht bestellt, weil die gesetzlichen Voraussetzungen dafür nicht vorliegen.
        Bei Fragen zum Datenschutz wende dich direkt an die oben genannte Adresse.
      </p>

      <h2 id="hosting">2. Hosting und Server-Logfiles</h2>
      <p>
        {LEGAL.webHost && <>Die Website wird bei {LEGAL.webHost} ausgeliefert. </>}
        Produktkatalog und Besuchsstatistik liegen in einer Datenbank bei Supabase Inc. (USA), Serverstandort:{' '}
        {LEGAL.supabaseRegion}.
        Mit Supabase besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.
      </p>
      <p>
        Bei jedem Aufruf übermittelt dein Browser technisch notwendige Daten, die in Server-Logfiles gespeichert
        werden: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, übertragene Datenmenge, Browser und Betriebssystem.
        Ohne diese Daten kann die Seite nicht ausgeliefert und nicht vor Angriffen geschützt werden. Rechtsgrundlage
        ist unser berechtigtes Interesse an einem sicheren und funktionierenden Angebot (Art. 6 Abs. 1 lit. f DSGVO).
        Die Logfiles werden vom Hoster nach kurzer Zeit automatisch gelöscht.
      </p>
      <p>
        Soweit dabei Daten in die USA übertragen werden, stützt sich das auf den Angemessenheitsbeschluss der
        EU-Kommission zum EU-US Data Privacy Framework oder auf EU-Standardvertragsklauseln.
      </p>

      <h2 id="bilder">3. Produktbilder (Cloudflare R2)</h2>
      <p>
        Fotos und Darstellungen der Bikes und Teile sowie Videovorschaubilder werden aus dem Speicherdienst R2 der
        Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA, ausgeliefert. Dein Browser lädt die Bilder direkt
        von dort, dabei erhält Cloudflare deine IP-Adresse und die Daten aus Abschnitt 2. Rechtsgrundlage ist unser
        berechtigtes Interesse an einer schnellen und zuverlässigen Auslieferung der Bilder (Art. 6 Abs. 1 lit. f DSGVO).
        Mit Cloudflare besteht ein Vertrag zur Auftragsverarbeitung; Cloudflare ist nach dem EU-US Data Privacy Framework
        zertifiziert. Mehr dazu:{' '}
        <a href="https://www.cloudflare.com/de-de/privacypolicy/" target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung von Cloudflare
        </a>
        .
      </p>

      <h2 id="statistik">4. Besuchs- und Nutzungsstatistik, Einwilligung</h2>
      <h3>Ohne Einwilligung</h3>
      <p>
        Wir zählen jeden Seitenaufruf in unserer eigenen Datenbank bei Supabase. Gespeichert werden nur: die aufgerufene
        Seite, der Zeitpunkt, ob es der erste Aufruf des Besuchs war, und bei diesem ersten Aufruf die Domain der Seite,
        von der du gekommen bist (z. B. „google.com“ – ohne Pfad und Suchbegriffe). Kommst du über einen Link mit
        Kampagnen-Kennzeichnung (z. B. „?utm_source=instagram“ in einem Social-Media-Profil), speichern wir beim ersten
        Aufruf auch diese Kennzeichnung (Quelle, Medium, Kampagne) und entfernen sie danach aus der Adresszeile. So sehen
        wir, über welche Kanäle Besucher zu uns finden – nicht, wer du bist.
      </p>
      <p>
        Außerdem zählen wir, wie die Seite genutzt wird: welchen Schritt des Konfigurators du erreichst, welches Bike du
        am Ende zusammengestellt hast (Bike-Typ, Rahmen, Schaltgruppe, Laufräder), welche Händler-Links du anklickst,
        ob du eine PDF-Liste herunterlädst und welche Tutorial-Videos du startest. Gespeichert werden dabei nur der
        Name des Ereignisses, das betroffene Produkt oder Video, die Stelle auf der Seite und der Zeitpunkt, bei
        Händler-Links außerdem der Händler (z. B. AliExpress oder LAMEDA) – nicht die vollständige Link-Adresse – und die
        oben genannte Herkunft des Besuchs (Domain der verweisenden Seite oder Kampagnen-Kennzeichnung). So sehen wir,
        welche Produkte und Händler am häufigsten angeklickt werden und über welche Kanäle diese Klicks kommen. Dein Budget,
        deine Körpermaße und andere Eingaben werden nie übertragen.
      </p>
      <p>
        Dabei wird weder deine IP-Adresse noch eine Kennung gespeichert, ein Aufruf oder Klick lässt sich also keiner
        Person zuordnen. Rechtsgrundlage ist unser berechtigtes Interesse, zu verstehen, welche Inhalte und Produkte
        genutzt werden, um das Angebot zu verbessern (Art. 6 Abs. 1 lit. f DSGVO). Auf deinem Gerät wird dafür nichts
        gespeichert oder ausgelesen.      </p>
      <h3>Mit Einwilligung</h3>
      <p>
        Wenn du im Banner auf „Einverstanden“ klickst, speichern wir zusätzlich eine zufällig erzeugte Besucher-ID im
        lokalen Speicher deines Browsers (localStorage) und eine Sitzungs-ID, die beim Schließen des Browsers gelöscht
        wird (sessionStorage). Damit können wir Besuche und wiederkehrende Besucher zählen und Klicks einem Besuch
        zuordnen, etwa um zu sehen, wie viele Besuche eine Konfiguration abschließen. Die IDs enthalten keine
        Informationen über dich und werden nicht mit anderen Daten zusammengeführt. Rechtsgrundlage ist deine
        Einwilligung (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO).
      </p>
      <p>
        Deine Entscheidung selbst speichern wir im localStorage, damit der Banner nicht bei jedem Besuch erscheint. Das
        ist dafür technisch unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Genauso merken wir uns dort, wenn du den
        Hinweis zur Testphase im Konfigurator, den Hinweis auf Partner-Rabatte oder das Newsletter-Fenster geschlossen hast, damit er nicht erneut erscheint.
      </p>
      <p>
        Du kannst deine Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen:{' '}
        <button type="button" className={styles.inlineButton} onClick={openConsentSettings}>
          Cookie-Einstellungen öffnen
        </button>
        . Beim Ablehnen werden die IDs aus deinem Browser gelöscht.
      </p>
      <p>
        Die Statistikdaten werden nach {LEGAL.statsRetentionMonths} Monaten automatisch gelöscht. Wir verwenden keine
        Analysedienste von Drittanbietern wie Google Analytics. Zur Werbung von Google siehe Abschnitt 10.
      </p>

      <h2 id="konfigurator">5. Konfigurator und PDF-Export</h2>
      <p>
        Deine Angaben im Konfigurator – Budget, Körpergröße und Schrittlänge – werden nur in deinem Browser verarbeitet
        und nicht an uns übertragen. Von den gewählten Teilen erfassen wir nur anonym, wie oft sie gewählt werden (siehe
        Abschnitt 4). Die PDF-Teileliste und die Werkzeugliste werden direkt in deinem Browser erzeugt. Beim Schließen der
        Seite sind deine Angaben weg.
      </p>

      <h2 id="fragen">6. Fragen und Feedback an uns</h2>
      <p>
        Über das Formular „Frage stellen“ kannst du uns Fragen zum Bike und zum Aufbau, Feedback zur Website oder
        Verbesserungsvorschläge für den Konfigurator schicken. Gespeichert werden deine Nachricht, die gewählte Art
        (Frage, Feedback oder Vorschlag), die E-Mail-Adresse, optional dein Name, das Thema bzw. die gewählten Teile, auf
        die sich die Nachricht bezieht, und ob du einer Veröffentlichung zustimmst. Die Daten liegen in unserer Datenbank bei Supabase
        (siehe Abschnitt 2). Wir nutzen sie nur, um deine Frage zu beantworten bzw. dein Feedback auszuwerten und
        dich per E-Mail über den Eingang, die Antwort oder Rückfragen zu informieren. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du
        jederzeit per E-Mail an <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> widerrufen kannst.
      </p>
      <p>
        Hast du zugestimmt, können wir die Frage mit unserer Antwort ohne Namen und E-Mail-Adresse auf der Website
        veröffentlichen; persönliche Angaben im Fragetext entfernen wir vorher. Die E-Mails verschicken wir über den Dienst
        Resend (Resend, Inc., USA), mit dem ein Vertrag zur Auftragsverarbeitung besteht. Der Versand läuft über
        Server in der EU (Irland); weil Resend ein US-Unternehmen ist, kann ein Zugriff aus den USA nicht ausgeschlossen
        werden (Grundlage: EU-Standardvertragsklauseln). Öffnungen und Klicks in den E-Mails werten wir nicht aus.
      </p>
      <p>
        Benachrichtigungen über neue Nachrichten und E-Mails, die du uns direkt schreibst, empfangen wir in einem
        Postfach bei Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland). E-Mails an Adressen
        unserer Domain pelaro.one leitet Cloudflare (siehe Abschnitt 3) dorthin weiter, ohne sie zu speichern. Rechtsgrundlage
        ist unser berechtigtes Interesse, Anfragen zu beantworten (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
      <p>
        Name und E-Mail-Adresse löschen wir automatisch 6 Monate nach der Antwort. Nicht veröffentlichte Fragen löschen
        wir 12 Monate nach der Bearbeitung vollständig.
      </p>

      <h2 id="newsletter">7. Newsletter</h2>
      <p>
        Über das Newsletter-Fenster oder die Seite <a href="/newsletter">Newsletter</a> kannst du dich für unseren
        Newsletter anmelden. Darin informieren wir über neue Rahmen, Komponenten und Bike-Typen im Konfigurator,
        Aufbau-Tipps und Rabattaktionen. Pflichtangabe ist nur deine E-Mail-Adresse.
      </p>
      <p>
        Wir nutzen das Double-Opt-in-Verfahren: Nach der Anmeldung schicken wir dir eine E-Mail mit einem
        Bestätigungslink. Erst wenn du ihn anklickst, bist du eingetragen. Als Nachweis deiner Einwilligung speichern wir
        deine E-Mail-Adresse, den Zeitpunkt von Anmeldung und Bestätigung, wo du dich angemeldet hast (Fenster oder Seite)
        und den Wortlaut der Einwilligung. Die Daten liegen in unserer Datenbank bei Supabase (siehe Abschnitt 2), die
        E-Mails verschicken wir über Resend (siehe Abschnitt 6). Öffnungen und Klicks werten wir nicht aus.
      </p>
      <p>
        Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 7 Abs. 2 Nr. 2 UWG). Du kannst sie jederzeit
        mit Wirkung für die Zukunft widerrufen: über den Abmeldelink in jeder E-Mail, auf der Seite{' '}
        <a href="/newsletter">Newsletter</a> oder per E-Mail an <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. Bei
        der Abmeldung löschen wir deine Adresse sofort. Bestätigst du die Anmeldung nicht, löschen wir die Adresse
        automatisch nach 30 Tagen.
      </p>

      <h2 id="youtube">8. YouTube-Videos</h2>
      <p>
        In den Anleitungen und auf der Startseite binden wir Videos von YouTube ein, einem Dienst der Google Ireland Limited, Gordon House,
        Barrow Street, Dublin 4, Irland. Solange du nicht auf „Abspielen“ klickst, wird nichts von YouTube geladen;
        die Vorschaubilder liefern wir selbst aus. Erst mit dem Klick lädt der Player im erweiterten Datenschutzmodus
        (youtube-nocookie.com). Dabei werden deine IP-Adresse und technische Daten an Google übertragen, auch in die
        USA; YouTube kann dabei Daten in deinem Browser speichern. Rechtsgrundlage ist deine Einwilligung durch den
        Klick (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Google ist nach dem EU-US Data Privacy Framework
        zertifiziert. Mehr dazu:{' '}
        <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung von Google
        </a>
        .
      </p>

      <h2 id="affiliate">9. Affiliate-Links und Händler</h2>
      <p>
        Links zu Händlern sind teilweise Affiliate-Links, vor allem zum Partnerprogramm von AliExpress und zu LAMEDA (über Shopify Collabs). Solange du einen
        Link nicht anklickst, werden keine Daten an den Händler übertragen. Klickst du darauf, wechselst du auf die Seite
        des Händlers; ab dann gilt dessen Datenschutzerklärung. Dass ein Link angeklickt wurde, zählen wir anonym (siehe
        Abschnitt 4). Der Händler kann dabei Cookies setzen, um zu erkennen,
        dass du über unseren Link gekommen bist, und uns eine Provision zuzuordnen. Wir selbst erhalten vom Händler keine
        personenbezogenen Daten, sondern nur zusammengefasste Angaben über vermittelte Käufe. Rechtsgrundlage ist unser
        berechtigtes Interesse an der Finanzierung dieses kostenlosen Angebots (Art. 6 Abs. 1 lit. f DSGVO).
      </p>

      <h2 id="werbung">10. Werbung (Google AdSense)</h2>
      <p>
        Zur Finanzierung dieses kostenlosen Angebots nutzen wir Google AdSense, einen Werbedienst der Google Ireland
        Limited, Gordon House, Barrow Street, Dublin 4, Irland. Beim Aufruf einer Seite lädt dein Browser dafür ein Script
        von Google. Dabei erhält Google deine IP-Adresse, die aufgerufene Seite sowie Angaben zu Browser und Gerät, auch
        in den USA. Über dieses Script wird auch die Einwilligungsabfrage von Google angezeigt.
      </p>
      <p>
        Stimmst du dort zu, können Google und die in der Abfrage genannten Werbepartner Cookies und ähnliche Kennungen
        auf deinem Gerät speichern und auslesen, um Anzeigen auszuliefern, zu personalisieren, ihre Häufigkeit zu begrenzen,
        ihre Wirkung zu messen und Missbrauch zu verhindern. Rechtsgrundlage ist deine Einwilligung (§ 25 Abs. 1 TDDDG,
        Art. 6 Abs. 1 lit. a DSGVO). Das Laden des Scripts und der Abfrage selbst stützen wir auf unser berechtigtes
        Interesse, das Angebot zu finanzieren und deine Entscheidung einzuholen (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
      <p>
        Deine Entscheidung kannst du jederzeit mit Wirkung für die Zukunft ändern, über den Link zu den Datenschutz- und
        Cookie-Einstellungen, den Google auf der Seite einblendet. Sie gilt getrennt von der Einwilligung zu unserer
        Statistik (Abschnitt 4). Personalisierte Werbung kannst du außerdem in den{' '}
        <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">
          Anzeigeneinstellungen von Google
        </a>{' '}
        abschalten. Google ist nach dem EU-US Data Privacy Framework zertifiziert. Mehr dazu:{' '}
        <a href="https://policies.google.com/technologies/partner-sites?hl=de" target="_blank" rel="noopener noreferrer">
          Wie Google Daten von Partner-Websites verwendet
        </a>
        .
      </p>

      <h2 id="schriften">11. Schriftarten</h2>
      <p>
        Die Schriften liegen auf unserem eigenen Server. Beim Laden der Seite wird keine Verbindung zu Google Fonts oder
        anderen Schrift-Anbietern aufgebaut.
      </p>

      <h2 id="rechte">12. Deine Rechte</h2>
      <p>Du hast jederzeit das Recht auf:</p>
      <ul>
        <li>Auskunft über die zu dir gespeicherten Daten (Art. 15 DSGVO)</li>
        <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
        <li>Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
        <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
        <li>
          Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO)
        </li>
        <li>Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
      </ul>
      <p>
        Schreib uns dafür einfach eine E-Mail an <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. Da wir keine
        Namen oder Konten speichern, können wir Daten meist nur zuordnen, wenn du uns z. B. deine Besucher-ID nennst.
      </p>
      <p>
        Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der für uns
        zuständigen Behörde:{' '}
        {LEGAL.supervisoryAuthority.url ? (
          <a href={LEGAL.supervisoryAuthority.url} target="_blank" rel="noopener noreferrer">
            {LEGAL.supervisoryAuthority.name}
          </a>
        ) : (
          LEGAL.supervisoryAuthority.name
        )}
        .
      </p>

      <p className={styles.updated}>
        Stand: {LEGAL.privacyUpdated} · <Link to="/impressum">Impressum</Link>
      </p>
    </div>
  )
}
