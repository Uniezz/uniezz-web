import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LegalPage, type LegalSection } from '@/components/features/legal';
import { privacyRouteHead } from '@/utils/routeHead';

export const Route = createFileRoute('/privacy')({
  head: () => privacyRouteHead(),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { i18n } = useTranslation();
  const pl = i18n.resolvedLanguage === 'pl';
  const sections: LegalSection[] = pl
    ? [
        {
          title: 'Kto odpowiada za Twoje dane',
          paragraphs: [
            'Administratorem danych jest MADIS sp. z o.o., KRS 0001213822, z siedzibą przy ul. Sądowej 2/11, 20-027 Lublin, Polska. W sprawach prywatności napisz na info@madis.it.com. Spółka nie wyznaczyła inspektora ochrony danych.',
          ],
        },
        {
          title: 'Jakie dane przetwarzamy i skąd je mamy',
          paragraphs: [
            'Przetwarzamy dane, które podajesz lub tworzysz w uniezz: adres e-mail, nazwę użytkownika, imię i nazwisko (opcjonalne), uczelnię, kierunek i wydział, rok studiów, datę urodzenia, język, zdjęcie, opis, zainteresowania i ustawienia profilu. Nazwa użytkownika jest unikalna, widoczna dla innych studentów i można ją wyszukać; możesz ją zmienić raz na 30 dni, a moderatorzy mogą zresetować nazwę naruszającą regulamin. Możemy otrzymać dane o tożsamości i studiach od uczelni lub systemu USOS, gdy logujesz się przez te usługi. Nie otrzymujemy Twojego hasła do USOS. Gdy logujesz się przez Google lub Apple albo dodajesz takie logowanie do konta, otrzymujemy identyfikator konta i adres e-mail; Apple przekazuje też imię i nazwisko (tylko przy pierwszym logowaniu) oraz kod autoryzacyjny, którym wycofujemy logowanie przez Apple po usunięciu konta. Gdy przestaniesz używać logowania przez Apple, Apple nas o tym powiadamia i usuwamy to logowanie; konto bez żadnego sposobu logowania jest usuwane.',
            'Jeśli potwierdzasz status studenta zdjęciem legitymacji studenckiej, przetwarzamy zdjęcie jej przodu i, jeśli je dodasz, tyłu, wraz z danymi na legitymacji (np. imię i nazwisko, zdjęcie, numer i uczelnia). Zdjęcia widzą tylko moderatorzy. Zapisujemy też decyzję, jej datę, powód odmowy i notatkę moderatora, które widzisz w aplikacji.',
            'Przetwarzamy również treści, które publikujesz lub przesyłasz: posty, komentarze, polubienia, zapisane posty, materiały do nauki, oceny, opinie o akademikach, zdjęcia akademików, które proponujesz, propozycje FAQ, zgłoszenia naruszeń oraz informacje o połączeniach i nagrodach w usłudze. Zgłoszenie może zawierać kopię zgłoszonej treści potrzebną do jej sprawdzenia.',
            'Gdy korzystasz z czatu, przetwarzamy treść wiadomości, zdjęcia i pliki przesłane w rozmowach (z nazwą, typem i rozmiarem pliku), informacje o rozmowach prywatnych i grupowych, w tym zdjęcie i opis grupy, prośbach o wiadomość (w tym o ich przyjęciu lub odrzuceniu), odczytaniu wiadomości i blokadach, a także Twoje ustawienie, kto może do Ciebie pisać. Wiadomości widzą uczestnicy rozmowy; moderatorzy mogą zobaczyć wiadomość, gdy ktoś ją zgłosi.',
            'Na podstawie uczelni i kierunku z Twojego profilu automatycznie dodajemy Cię do rozmów grupowych: wspólnej dla wszystkich studentów uniezz, Twojej uczelni i każdego Twojego kierunku. Pozostali członkowie tych grup widzą Cię na liście członków oraz Twoje wiadomości; w grupie kierunku widzą też informację o Twoim dołączeniu. Możesz opuścić taką grupę w dowolnym momencie i nie dodamy Cię do niej ponownie.',
            'W czacie przetwarzamy też reakcje, informację o edycji wiadomości, odpowiedzi i przekazane dalej wiadomości (przekazana wiadomość pokazuje jej pierwotnego autora), ankiety i oddane w nich głosy (w ankiecie jawnej uczestnicy rozmowy widzą, kto wybrał którą odpowiedź), wydarzenia, udostępnione posty, kursy, notatki i profile (udostępniony profil pokazuje imię i nazwisko, kierunek i zdjęcie) oraz przypięcie i wyciszenie rozmów. Gdy wysyłasz lokalizację, przetwarzamy jej współrzędne i opis; lokalizacja na żywo przez godzinę, do czasu jej zatrzymania, aktualizuje Twoją pozycję, którą widzą uczestnicy rozmowy. Gdy wiadomość zawiera link, nasz serwer pobiera stronę i zapisuje jej podgląd (adres, tytuł, opis i obraz); strona widzi wtedy nasz serwer, nie Ciebie. Przetwarzamy też informacje o tym, czy jesteś online, kiedy byłeś ostatnio aktywny i czy piszesz wiadomość; ostatnią aktywność możesz ukryć w ustawieniach czatu.',
            'Jeśli w funkcji Poznaj określisz, na co jesteś otwarty, Twoja karta jest pokazywana innym studentom: imię i nazwisko, płeć, wiek (wyliczony z daty urodzenia), uczelnia, poziom studiów, zdjęcia, opis, czego szukasz oraz zainteresowania.',
            'Gdy tworzysz plan (spotkanie na mapie w aplikacji od wersji 4.0.0), przetwarzamy jego cel, nazwę i współrzędne miejsca, czas, liczbę miejsc, listę uczestników oraz prośby o dołączenie. Inni studenci widzą cel, czas, liczbę miejsc i uczestników, Twój profil oraz punkt oddalony o 150–300 m od prawdziwego miejsca. Dokładne miejsce i listę uczestników widzą tylko osoby, które biorą udział, a miejsce także moderatorzy; dokładne miejsce planu oficjalnego, dodanego przez uniezz, widzą wszyscy. Gdy prosisz o dołączenie, organizator widzi Twój profil. O nowym planie powiadamiamy pełnoletnich studentów, którzy Cię obserwują lub są z Tobą połączeni. Mapa planów nie korzysta z lokalizacji Twojego telefonu; o planach w okolicy powiadamiamy na podstawie miasta Twojej uczelni.',
            'Zapisujemy monety, które zdobywasz i wydajesz, kupione przedmioty, superpolubienia i prezenty. Kolory, odznaki i ramki, których używasz, widzą inni. Osoba, której wyślesz superpolubienie lub prezent, dowiaduje się, że to Ty. Studenci z potwierdzonym statusem mogą zobaczyć, kto polubił post.',
            'Każde konto ma kod zaproszenia. Gdy ktoś założy konto z Twoim kodem, zapisujemy, kto kogo zaprosił, i przyznajemy obu osobom monety. Jeśli należysz do zespołu uniezz, nazwa Twojej roli (np. moderator) jest widoczna przy Twoim profilu, postach i w czacie.',
            'W ocenach studiów pokazujemy imię i nazwisko, stopień lub tytuł naukowy i uczelnię nauczycieli akademickich, pobrane z publicznego rejestru RAD-on, oraz oceny i opinie studentów o nich. Opinie są wyświetlane bez autora. Nauczyciel akademicki, którego dane widnieją w uniezz, może skorzystać z praw opisanych niżej, pisząc na info@madis.it.com.',
            'Opinie o akademikach (ocena i tekst) są wyświetlane bez autora. Dane akademików, ich zdjęcia oraz oceny i opinie z Map Google pobieramy z publicznej strony miejsca w Mapach Google; opinie zapisujemy z oceną i datą, bez imienia autora.',
            'Aby każdy mógł czytać treści w swoim języku, automatycznie tłumaczymy na polski, angielski, ukraiński i rosyjski teksty, które publikujesz: posty, komentarze, opis profilu, opinie o akademikach, nazwy i opisy kursów, tytuły plików, komentarze do kursów i opinie o nauczycielach akademickich. Język tekstu rozpoznajemy na naszym serwerze, a do tłumaczenia wysyłamy sam tekst, bez danych o autorze. Tłumaczenia przechowujemy razem z tekstem i usuwamy, gdy go zmienisz lub usuniesz. Wiadomości z czatu nie są tłumaczone.',
            'Bez konta możesz przeglądać część usługi, np. kursy, nauczycieli, listy plików (bez ich autorów), FAQ i akademiki; przetwarzamy wtedy tylko dane techniczne opisane niżej.',
            'Jeśli zezwolisz aplikacji na powiadomienia, przetwarzamy token powiadomień Twojego urządzenia oraz ustawienie powiadomień. Powiadomienie o wiadomości może zawierać imię nadawcy i początek wiadomości.',
            'Część powiadomień powstaje na podstawie aktywności: przypominamy o polubieniach czekających na odpowiedź i codziennych zadaniach, wysyłamy podsumowanie tygodnia, informujemy, gdy post zbierze dużo polubień, a nowej osobie, która jeszcze nic nie zrobiła w aplikacji, wysyłamy jedno przypomnienie. Wysyłamy też wiadomości od uniezz: jako powiadomienia, a e-mailem tylko wtedy, gdy włączysz to w ustawieniach. Zapisujemy, komu je wysłaliśmy i czy zostały otwarte, a przy e-mailach także czy dotarły i czy ktoś kliknął link.',
            'Podczas korzystania z serwisu przetwarzamy dane techniczne i diagnostyczne, takie jak adres IP, identyfikatory sesji i żądań, odwiedzone strony, interakcje z interfejsem oraz informacje o błędach. Zgłoszenia błędów, logi i pomiary działania naszego API są powiązane z identyfikatorem zalogowanego konta. Analityka nie rejestruje sesji; teksty i atrybuty elementów interfejsu są maskowane, a parametry zapytań URL usuwane.',
          ],
        },
        {
          title: 'Cele i podstawy prawne',
          bullets: [
            'Utworzenie konta, weryfikacja statusu studenta (przez uczelnię, USOS, e-mail uczelniany lub zdjęcie legitymacji sprawdzane przez moderatora), logowanie, w tym przez Google i Apple, i działanie funkcji uniezz — wykonanie umowy (art. 6 ust. 1 lit. b RODO).',
            'Wyświetlanie profilu, obsługa publikacji, komentarzy, materiałów, połączeń, planów, monet, zakupów i nagród, tłumaczenie treści oraz automatyczne rozmowy grupowe uczelni i kierunków — wykonanie umowy (art. 6 ust. 1 lit. b RODO).',
            'Prowadzenie czatu, dostarczanie wiadomości i próśb o wiadomość oraz wysyłanie powiadomień push — wykonanie umowy (art. 6 ust. 1 lit. b RODO).',
            'Wysyłanie wiadomości od uniezz e-mailem — Twoja zgoda (art. 6 ust. 1 lit. a RODO). Możesz ją wycofać w każdej chwili w ustawieniach aplikacji lub linkiem w e-mailu; nie wpływa to na wcześniejsze wysyłki.',
            'Przypomnienia oparte na aktywności, wiadomości od uniezz w powiadomieniach i pomiar, czy nasze wiadomości są otwierane — prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f RODO). Takie powiadomienia możesz wyłączyć w ustawieniach aplikacji.',
            'Obsługa zgłoszeń, przegląd przesłanych zdjęć przez moderatorów, limity wiadomości i próśb o wiadomość, zapobieganie nadużyciom, ochrona bezpieczeństwa i diagnozowanie awarii — prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f RODO). Moderatorzy mogą przeglądać zdjęcia profilowe, banery, zdjęcia w postach, zdjęcia grup i zdjęcia akademików oraz usuwać te, które naruszają regulamin; zdjęcia z rozmów oglądają tylko wtedy, gdy wiadomość zostanie zgłoszona. W rejestrze moderacji zapisujemy podjęte działanie, jego podstawę i notatkę moderatora, a uzasadnienie decyzji wysyłamy Ci e-mailem.',
            'Pokazywanie w ocenach studiów danych nauczycieli akademickich z publicznego rejestru oraz opinii o ich zajęciach, aby studenci mogli wymieniać się informacjami o studiach — prawnie uzasadniony interes administratora i studentów (art. 6 ust. 1 lit. f RODO).',
            'Wypełnienie obowiązków prawnych oraz ustalenie, dochodzenie lub obrona roszczeń — obowiązek prawny lub prawnie uzasadniony interes, zależnie od sprawy.',
          ],
        },
        {
          title: 'Komu przekazujemy dane',
          paragraphs: [
            'Dane udostępniamy dostawcom, którzy pomagają nam prowadzić uniezz: dostawcy infrastruktury bazy danych (Supabase), przechowywania plików (Amazon Web Services S3), wysyłki e-maili (Resend), wysyłki powiadomień push (Expo, a za jego pośrednictwem Apple Push Notification service i Firebase Cloud Messaging firmy Google), analityki produktu oraz monitorowania błędów i działania API (PostHog, dane przechowywane w Unii Europejskiej, we Frankfurcie), tłumaczenia treści (Google Cloud Translation, który otrzymuje tylko tłumaczony tekst), wewnętrznych powiadomień zespołu (Telegram — imię i nazwisko lub nazwa użytkownika oraz uczelnia osoby, która dołącza, potwierdza status studenta lub usuwa konto, a przy dołączeniu i potwierdzeniu także sposób weryfikacji; cel, miejsce, czas i liczba miejsc nowego planu studenta, bez danych organizatora; informacje o nowych zgłoszeniach i prośbach o weryfikację, bez danych osób; oraz informacja o zdjęciach akademików czekających na sprawdzenie) i pobierania publicznych miejsc z Map Google (Apify, który nie otrzymuje danych użytkowników). Dostawcy przetwarzają dane w naszym imieniu na podstawie umów. Dane nie są sprzedawane.',
            'Gdy wybierzesz logowanie uczelniane, odpowiedni dostawca tożsamości lub system uczelni uczestniczy w uwierzytelnianiu; gdy logujesz się przez Google lub Apple, uwierzytelnia Cię Google lub Apple. Niektóre podmioty mogą przetwarzać dane poza Europejskim Obszarem Gospodarczym. Jeśli dojdzie do takiego transferu, zapewnimy odpowiedni mechanizm wymagany przez RODO, taki jak decyzja stwierdzająca odpowiedni stopień ochrony lub standardowe klauzule umowne.',
            'Mapę planów w aplikacji dostarcza Apple (iOS) lub Google (Android). Gdy ją otwierasz, telefon łączy się z tym dostawcą, który otrzymuje dane techniczne, takie jak adres IP i wyświetlany obszar mapy.',
          ],
        },
        {
          title: 'Jak długo przechowujemy dane',
          paragraphs: [
            'Dane konta przechowujemy, dopóki konto jest aktywne. Po zleceniu usunięcia rozpoczynamy proces usuwania konta i powiązanych danych. Niektóre komentarze z odpowiedziami mogą pozostać w formie zanonimizowanej. Utworzone przez Ciebie kursy mogą pozostać z anonimową informacją o autorze, natomiast powiązane z kontem pliki są usuwane. Twoje wiadomości są usuwane, a w rozmowach pozostaje jedynie informacja, że wiadomość została usunięta; rozmowy prywatne z Twoim udziałem są usuwane w całości, a Twoje członkostwo w rozmowach grupowych się kończy. Usuwamy też Twoje reakcje, głosy w ankietach, ustawienia czatu, informację o ostatniej aktywności, oceny i opinie, w tym opinie o akademikach, oraz przesłane przez Ciebie zdjęcia akademików. Pozycja z lokalizacji na żywo przestaje się aktualizować po godzinie lub wcześniej, gdy ją zatrzymasz. Podgląd linku pozostaje w pamięci podręcznej bez powiązania z Tobą, gdy usuniesz wiadomość. Token powiadomień usuwamy przy wylogowaniu i usunięciu konta. Zdjęcia legitymacji usuwamy, gdy moderator podejmie decyzję; prośbę, której nikt nie rozpatrzy w ciągu 14 dni, odrzucamy. Decyzję, jej powód i notatkę przechowujemy, dopóki konto istnieje. Kopie treści zawarte w zgłoszeniach są anonimizowane po usunięciu konta; po 60 dniach usuwamy kopię zgłoszonej treści i odniesienie do zgłoszonej osoby. Dane techniczne i dane dostawców mogą być przechowywane przez czas niezbędny do bezpieczeństwa, diagnostyki lub zgodności z prawem.',
            'Plan, jego dokładne miejsce i listę uczestników przechowujemy także po jego zakończeniu, do czasu usunięcia konta organizatora lub usunięcia planu przez moderatora. Udział i prośby o dołączenie usuwamy też razem z kontem uczestnika. Uczestnicy tracą dostęp do czatu planu około 48 godzin po jego zakończeniu lub odwołaniu. Historię monet, zakupów oraz wysłanych i otwartych wiadomości od uniezz przechowujemy, dopóki konto istnieje.',
          ],
        },
        {
          title: 'Twoje prawa',
          paragraphs: [
            'Możesz żądać dostępu do danych, ich sprostowania, usunięcia lub ograniczenia przetwarzania, a także wnieść sprzeciw wobec przetwarzania opartego na uzasadnionym interesie i żądać przeniesienia danych, gdy ma to zastosowanie. Możesz również złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych. Napisz na info@madis.it.com, aby skorzystać ze swoich praw.',
          ],
        },
        {
          title: 'Pliki cookie i analityka',
          paragraphs: [
            'Serwis używa plików cookie niezbędnych do utrzymania bezpiecznej sesji logowania. Korzystamy też z PostHog do pomiaru użycia serwisu i jego ulepszania, co może korzystać z plików cookie lub podobnego zapisu w przeglądarce. Możesz ograniczyć pliki cookie w ustawieniach przeglądarki; może to wpłynąć na działanie logowania lub innych funkcji.',
            'Aplikacja mobilna przechowuje na urządzeniu sesję logowania i ustawienia, a PostHog zapisuje w niej losowy identyfikator instalacji. Powiadomienia możesz wyłączyć w ustawieniach aplikacji lub systemu.',
          ],
        },
        {
          title: 'Wiek i zmiany polityki',
          paragraphs: [
            'uniezz jest przeznaczone dla osób, które ukończyły 16 lat. Funkcje randkowe oraz tworzenie planów i udział w nich są dostępne wyłącznie dla osób pełnoletnich. Politykę możemy aktualizować; aktualna wersja jest publikowana pod tym adresem. W sprawach dotyczących danych napisz na info@madis.it.com.',
          ],
        },
      ]
    : [
        {
          title: 'Who is responsible for your data',
          paragraphs: [
            'The controller is MADIS sp. z o.o., KRS 0001213822, registered at Sądowa 2/11, 20-027 Lublin, Poland. Contact us about privacy at info@madis.it.com. The company has not appointed a Data Protection Officer.',
          ],
        },
        {
          title: 'Data we collect and where it comes from',
          paragraphs: [
            'We process information you provide or create in uniezz: email address, username, name (optional), university, study programme and faculty, year of study, date of birth, language, photo, bio, interests and profile settings. Your username is unique, visible to other students and searchable; you can change it once every 30 days, and moderators can reset one that breaks the Terms. When you sign in through a university service or USOS, we may receive identity and study information from that provider. We do not receive your USOS password. When you sign in with Google or Apple, or add such a sign-in to your account, we receive the account identifier and email address; Apple also shares your name (on the first sign-in only) and an authorisation code we use to revoke Sign in with Apple when your account is deleted. When you stop using Sign in with Apple, Apple notifies us and we remove that sign-in; an account left without any way to sign in is deleted.',
            'If you confirm your student status with a photo of your student ID, we process a photo of its front and, if you add one, its back, with the details on the ID (such as your name, photo, number and university). Only moderators see the photos. We also record the decision, its date, the reason for a refusal and the moderator’s note, which you see in the app.',
            'We also process content you publish or upload: posts, comments, likes, saved posts, study materials, ratings, dorm reviews, dorm photos you propose, FAQ proposals, reports of violations, and information about connections and rewards in the service. A report may include a copy of the reported content so we can review it.',
            'When you use chat, we process the content of messages, photos and files sent in conversations (with the file name, type and size), information about direct and group conversations, including a group’s photo and description, message requests (including whether they were accepted or declined), read status and blocks, and your setting for who can message you. Messages are visible to the people in the conversation; moderators may see a message when someone reports it.',
            'Based on the university and programme in your profile, we automatically add you to group conversations: one for all uniezz students, one for your university and one for each of your programmes. Other members of these groups see you in the member list and see your messages; in a programme group they also see that you joined. You can leave such a group at any time, and we will not add you back.',
            'In chat we also process reactions, whether a message was edited, replies and forwarded messages (a forwarded message shows its original author), polls and the votes cast in them (in a public poll, the people in the conversation see who chose which option), events, shared posts, courses, notes and profiles (a shared profile shows the name, programme and photo), and which conversations you pin or mute. When you send a location, we process its coordinates and label; a live location updates your position, visible to the people in the conversation, for one hour or until you stop it. When a message contains a link, our server fetches the page and stores a preview of it (address, title, description and image); the website then sees our server, not you. We also process whether you are online, when you were last active, and whether you are typing; you can hide your last activity in chat settings.',
            'Every account has an invite code. When someone creates an account with your code, we record who invited whom and award coins to both of you. If you are on the uniezz team, the name of your role (such as moderator) is shown on your profile, posts and in chat.',
            'In study ratings we show the name, academic degree or title and university of academic teachers, taken from the public RAD-on register, together with students’ ratings and reviews of them. Reviews are shown without their author. An academic teacher whose data appears in uniezz can exercise the rights described below by writing to info@madis.it.com.',
            'Dorm reviews (a rating and text) are shown without their author. Dorm details, photos, and Google ratings and reviews come from the dorm’s public Google Maps place; we store a Google review with its rating and date, without the author’s name.',
            'So everyone can read content in their own language, we automatically translate text you publish into Polish, English, Ukrainian and Russian: posts, comments, your profile bio, dorm reviews, course names and descriptions, file titles, course comments and reviews of academic teachers. We detect the text’s language on our server and send only the text for translation, without any details about its author. We store translations with the text and delete them when you change or delete it. Chat messages are not translated.',
            'Without an account you can browse parts of the service, such as courses, teachers, file lists (without their authors), the FAQ and dorms; we then process only the technical data described below.',
            'If you choose in Meet what you are open to, your card is shown to other students: first and last name, gender, age (calculated from your date of birth), university, level of study, photos, bio, what you are looking for and interests.',
            'When you create a plan (a meetup on the map, in the app from version 4.0.0), we process its goal, the name and coordinates of the place, the time, the number of places, the list of participants and requests to join. Other students see the goal, time, number of places and participants, your profile, and a point 150–300 m from the real place. Only people who take part see the exact place and the list of participants, and moderators see the place too; everyone sees the exact place of an official plan, which uniezz adds. When you ask to join, the organiser sees your profile. We notify adult students who follow you or are connected with you about your new plan. The plans map does not use your phone’s location; we notify you about plans nearby based on your university’s city.',
            'We record the coins you earn and spend, the items you buy, superlikes and gifts. Others see the colours, badges and frames you use. A person you send a superlike or a gift to learns that it was you. Students with a confirmed student status can see who liked a post.',
            'If you allow notifications in the app, we process your device’s notification token and your notification setting. A message notification may include the sender’s first name and the beginning of the message.',
            'Some notifications are based on activity: we remind you about likes waiting for an answer and daily quests, send a weekly summary, tell you when a post gets many likes, and send one reminder to a new person who has not done anything in the app yet. We also send news from uniezz: as notifications, and by email only if you turn it on in settings. We record who we sent it to and whether it was opened, and for emails also whether it arrived and whether a link was clicked.',
            'While you use the service, we process technical and diagnostic data such as IP address, session and request identifiers, pages visited, interface interactions and error information. Error reports, logs and performance measurements from our API are linked to the signed-in account’s identifier. Product analytics does not record sessions; interface text and element attributes are masked, and URL query parameters are removed.',
          ],
        },
        {
          title: 'Purposes and legal bases',
          bullets: [
            'Creating your account, verifying student status (through your university, USOS, a university email or a student ID photo checked by a moderator), signing you in, including with Google and Apple, and providing uniezz features — performing our contract with you (Article 6(1)(b) GDPR).',
            'Displaying profiles, providing posts, comments, study materials, connections, plans, coins, purchases and rewards, translating content, and automatic university and programme group conversations — performing our contract with you (Article 6(1)(b) GDPR).',
            'Providing chat, delivering messages and message requests, and sending push notifications — performing our contract with you (Article 6(1)(b) GDPR).',
            'Sending news from uniezz by email — your consent (Article 6(1)(a) GDPR). You can withdraw it at any time in the app settings or with the link in the email; this does not affect emails already sent.',
            'Reminders based on activity, news from uniezz in notifications, and measuring whether our news is opened — our legitimate interests (Article 6(1)(f) GDPR). You can turn these notifications off in the app settings.',
            'Handling reports, moderators reviewing uploaded photos, limits on messages and message requests, preventing abuse, protecting security and diagnosing failures — our legitimate interests (Article 6(1)(f) GDPR). Moderators may review profile photos, banners, photos in posts, group photos and dorm photos and remove those that break the Terms; they see photos from conversations only when a message is reported. In the moderation log we record the action taken, its ground and the moderator’s note, and we email you the statement of reasons.',
            'Showing data of academic teachers from a public register and reviews of their classes in study ratings, so that students can share information about their studies — our and students’ legitimate interests (Article 6(1)(f) GDPR).',
            'Meeting legal obligations and establishing, exercising or defending legal claims — a legal obligation or our legitimate interests, depending on the matter.',
          ],
        },
        {
          title: 'Who receives your data',
          paragraphs: [
            'We share data with providers that help us operate uniezz: database infrastructure (Supabase), file storage (Amazon Web Services S3), email delivery (Resend), push notification delivery (Expo, and through it Apple Push Notification service and Google’s Firebase Cloud Messaging), product analytics and API error and performance monitoring (PostHog, with data stored in the European Union, in Frankfurt), content translation (Google Cloud Translation, which receives only the text being translated), internal team notifications (Telegram: the name or username and university of a student who joins, confirms their student status or deletes their account, and on joining and confirming also how they were verified; the goal, place, time and number of places of a student’s new plan, without the organiser’s details; notices of new reports and verification requests, without anyone’s details; and a notice of dorm photos waiting for review), and reading public Google Maps places (Apify, which receives no user data). These providers process data on our behalf under data processing agreements. We do not sell personal data.',
            'If you choose university sign-in, the relevant identity provider or university system participates in authentication; if you sign in with Google or Apple, Google or Apple authenticates you. Some providers may process data outside the European Economic Area. If such a transfer occurs, we will ensure it is covered by a GDPR transfer mechanism, such as an adequacy decision or standard contractual clauses.',
            'The plans map in the app comes from Apple (iOS) or Google (Android). When you open it, your phone connects to that provider, which receives technical data such as your IP address and the area of the map you view.',
          ],
        },
        {
          title: 'How long we keep data',
          paragraphs: [
            'We keep account data while your account is active. When you request account deletion, we start a process to delete the account and associated data. Some comments with replies may remain in anonymised form. Courses you created may remain with anonymous creator attribution, while files associated with your account are deleted. Your messages are deleted, and conversations show only that a message was deleted; direct conversations you took part in are deleted entirely, and you leave group conversations. We also delete your reactions, poll votes, chat settings, last activity, ratings and reviews, including dorm reviews, and the dorm photos you uploaded. A live location stops updating after one hour, or earlier when you stop it. When you delete a message, its link preview stays in our cache without any link to you. We delete your notification token when you sign out or delete your account. Student ID photos are deleted once a moderator decides; a request nobody decides within 14 days is declined. We keep the decision, its reason and the note while the account exists. Copies of content in reports are anonymised after the account is deleted; after 60 days we delete the reported content copy and its reference to the reported person. Technical and provider data may be kept as needed for security, diagnostics or legal compliance.',
            'We keep a plan, its exact place and the list of participants after it ends too, until the organiser’s account is deleted or a moderator removes the plan. Participation and requests to join are also deleted with the participant’s account. Participants lose access to the plan’s chat about 48 hours after it ends or is canceled. We keep the history of coins, purchases, and news from uniezz sent and opened while the account exists.',
          ],
        },
        {
          title: 'Your rights',
          paragraphs: [
            'You may request access to, correction or deletion of your data, restriction of processing, and portability where applicable. You may object to processing based on legitimate interests. You can also lodge a complaint with the President of the Polish Personal Data Protection Office (UODO). Contact info@madis.it.com to exercise your rights.',
          ],
        },
        {
          title: 'Cookies and analytics',
          paragraphs: [
            'The service uses cookies needed to maintain a secure sign-in session. We also use PostHog to measure use of the service and improve it, which may use cookies or similar browser storage. You can restrict cookies in your browser settings; this may affect sign-in or other features.',
            'The mobile app stores your sign-in session and settings on your device, and PostHog stores a random installation identifier in it. You can turn notifications off in the app or system settings.',
          ],
        },
        {
          title: 'Age and policy changes',
          paragraphs: [
            'uniezz is intended for people aged 16 or older. Dating features, and creating and joining plans, are available only to adults. We may update this policy; the current version will be available at this address. For privacy requests, contact info@madis.it.com.',
          ],
        },
      ];

  return (
    <LegalPage
      title={pl ? 'Polityka prywatności' : 'Privacy Policy'}
      intro={
        pl
          ? 'Ta polityka wyjaśnia, jak uniezz zbiera i wykorzystuje Twoje dane osobowe.'
          : 'This policy explains how uniezz collects and uses your personal data.'
      }
      sections={sections}
      updatedAt="2026-12-24"
    />
  );
}
