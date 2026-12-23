// Демонстрационный каталог. Чтобы добавить карточку — скопируйте блок add(...) и измените значения.
// Рейтингов здесь намеренно нет: выдуманные оценки показывать нельзя.
import type { Work, WorkType } from "@/types";

/** Списки задаются строками через запятую — так короче и легче редактировать */
function add(
  id: string, type: WorkType, ru: string, en: string, year: number,
  creators: string, cast: string, country: string, genres: string, moods: string,
  duration: number, descRu: string, descEn: string, addedAt = "2026-10-01",
): Work {
  const list = (value: string) => (value ? value.split(",").map((s) => s.trim()) : []);
  return {
    id, type, title: { ru, en }, year, creators: list(creators), cast: list(cast), country,
    genres: list(genres), moods: list(moods), duration,
    description: { ru: descRu, en: descEn }, addedAt, source: "demo",
  };
}

export const WORKS: Work[] = [
  // ───────── Фильмы ─────────
  add("arrival", "movie", "Прибытие", "Arrival", 2016, "Denis Villeneuve", "Amy Adams, Jeremy Renner", "us", "scifi,drama", "atmospheric,thoughtful,mysterious,twisty", 116,
    "Лингвист пытается понять язык пришельцев, прежде чем мир сорвётся в войну.", "A linguist races to understand an alien language before the world slides into war.", "2026-12-18"),
  add("spirited-away", "movie", "Унесённые призраками", "Spirited Away", 2001, "Hayao Miyazaki", "Rumi Hiiragi, Miyu Irino", "jp", "animation,fantasy,family", "atmospheric,cozy,inspiring,mysterious", 125,
    "Девочка попадает в мир духов и должна спасти родителей.", "A girl enters a world of spirits and has to save her parents."),
  add("grand-budapest", "movie", "Отель «Гранд Будапешт»", "The Grand Budapest Hotel", 2014, "Wes Anderson", "Ralph Fiennes, Tony Revolori", "us", "comedy,adventure", "light,funny,atmospheric", 100,
    "Легендарный консьерж и его юный помощник оказываются втянуты в историю с наследством.", "A legendary concierge and his lobby boy get tangled in a fight over an inheritance."),
  add("parasite", "movie", "Паразиты", "Parasite", 2019, "Bong Joon-ho", "Song Kang-ho, Choi Woo-shik", "kr", "thriller,drama,comedy", "tense,twisty,thoughtful", 132,
    "Бедная семья постепенно проникает в дом богатой — и всё выходит из-под контроля.", "A poor family works its way into a rich household, until things spiral."),
  add("amelie", "movie", "Амели", "Amélie", 2001, "Jean-Pierre Jeunet", "Audrey Tautou, Mathieu Kassovitz", "fr", "comedy,romance", "cozy,light,inspiring", 122,
    "Застенчивая официантка тайно меняет к лучшему жизни людей вокруг.", "A shy waitress secretly improves the lives of the people around her."),
  add("inception", "movie", "Начало", "Inception", 2010, "Christopher Nolan", "Leonardo DiCaprio, Marion Cotillard", "us", "scifi,thriller", "tense,twisty,epic", 148,
    "Команда проникает в чужие сны, чтобы не украсть идею, а внедрить её.", "A crew enters dreams not to steal an idea but to plant one."),
  add("stalker", "movie", "Сталкер", "Stalker", 1979, "Andrei Tarkovsky", "Alexander Kaidanovsky, Anatoly Solonitsyn", "ru", "scifi,drama,classic", "atmospheric,thoughtful,mysterious,melancholic", 162,
    "Проводник ведёт писателя и профессора в Зону, где исполняются желания.", "A guide leads a writer and a professor into the Zone, where wishes come true."),
  add("paddington-2", "movie", "Приключения Паддингтона 2", "Paddington 2", 2017, "Paul King", "Ben Whishaw, Hugh Grant", "gb", "comedy,family,adventure", "cozy,light,funny,inspiring", 104,
    "Вежливый медвежонок ищет пропавшую книгу и восстанавливает своё доброе имя.", "A polite bear hunts for a stolen book to clear his name."),
  add("interstellar", "movie", "Интерстеллар", "Interstellar", 2014, "Christopher Nolan", "Matthew McConaughey, Anne Hathaway", "us", "scifi,drama,adventure", "epic,thoughtful,melancholic", 169,
    "Экспедиция через червоточину ищет человечеству новый дом.", "An expedition crosses a wormhole in search of a new home for humanity."),
  add("intouchables", "movie", "1+1", "The Intouchables", 2011, "Olivier Nakache, Éric Toledano", "François Cluzet, Omar Sy", "fr", "comedy,drama", "light,inspiring,funny,cozy", 112,
    "Парализованный аристократ нанимает помощника, далёкого от его мира.", "A paralysed aristocrat hires a carer from a very different world."),
  add("knives-out", "movie", "Достать ножи", "Knives Out", 2019, "Rian Johnson", "Daniel Craig, Ana de Armas", "us", "detective,comedy,crime", "twisty,funny,light,mysterious", 130,
    "Частный сыщик расследует смерть писателя в доме, полном подозреваемых.", "A private detective probes a novelist's death in a house full of suspects.", "2026-12-12"),
  add("blade-runner-2049", "movie", "Бегущий по лезвию 2049", "Blade Runner 2049", 2017, "Denis Villeneuve", "Ryan Gosling, Harrison Ford", "us", "scifi,thriller", "atmospheric,melancholic,epic,mysterious", 164,
    "Офицер полиции находит тайну, способную разрушить хрупкий порядок.", "A police officer uncovers a secret that could break a fragile order."),

  // ───────── Сериалы ─────────
  add("dark", "series", "Тьма", "Dark", 2017, "Baran bo Odar, Jantje Friese", "Louis Hofmann, Lisa Vicari", "de", "scifi,thriller,detective", "mysterious,twisty,atmospheric,tense", 55,
    "Исчезновение ребёнка раскрывает тайну, связавшую четыре семьи сквозь время.", "A child's disappearance exposes a secret binding four families across time.", "2026-12-15"),
  add("twin-peaks", "series", "Твин Пикс", "Twin Peaks", 1990, "David Lynch, Mark Frost", "Kyle MacLachlan, Sheryl Lee", "us", "detective,drama,horror", "mysterious,atmospheric,cozy", 47,
    "Агент ФБР расследует убийство в городке, где всё не то, чем кажется.", "An FBI agent investigates a murder in a town where nothing is as it seems."),
  add("sherlock", "series", "Шерлок", "Sherlock", 2010, "Mark Gatiss, Steven Moffat", "Benedict Cumberbatch, Martin Freeman", "gb", "detective,crime,drama", "twisty,tense,funny", 90,
    "Холмс и Ватсон расследуют преступления в современном Лондоне.", "Holmes and Watson solve crimes in modern London."),
  add("breaking-bad", "series", "Во все тяжкие", "Breaking Bad", 2008, "Vince Gilligan", "Bryan Cranston, Aaron Paul", "us", "crime,drama,thriller", "tense,twisty,thoughtful", 47,
    "Учитель химии начинает производить наркотики и постепенно теряет себя.", "A chemistry teacher turns drug maker and slowly loses himself."),
  add("severance", "series", "Разделение", "Severance", 2022, "Dan Erickson, Ben Stiller", "Adam Scott, Britt Lower", "us", "scifi,thriller,drama", "mysterious,twisty,atmospheric,thoughtful", 50,
    "Сотрудникам разделили память на рабочую и личную. Что скрывает компания?", "Workers have their work and home memories split. What is the company hiding?"),
  add("chernobyl", "series", "Чернобыль", "Chernobyl", 2019, "Craig Mazin, Johan Renck", "Jared Harris, Stellan Skarsgård", "us", "drama,history,thriller", "tense,thoughtful,melancholic", 65,
    "Драматическая реконструкция аварии 1986 года и людей, устранявших её последствия.", "A dramatisation of the 1986 disaster and the people who dealt with it."),
  add("ted-lasso", "series", "Тед Лассо", "Ted Lasso", 2020, "Jason Sudeikis, Bill Lawrence", "Jason Sudeikis, Hannah Waddingham", "us", "comedy,drama", "cozy,light,funny,inspiring", 40,
    "Неунывающий тренер из Америки берётся за английский футбольный клуб.", "A relentlessly upbeat American coach takes over an English football club."),
  add("mr-robot", "series", "Мистер Робот", "Mr. Robot", 2015, "Sam Esmail", "Rami Malek, Christian Slater", "us", "thriller,drama,crime", "twisty,tense,mysterious", 50,
    "Замкнутый программист втягивается в заговор хакеров против корпорации.", "A withdrawn programmer is drawn into a hacker plot against a corporation."),
  add("black-mirror", "series", "Чёрное зеркало", "Black Mirror", 2011, "Charlie Brooker", "", "gb", "scifi,thriller,drama", "thoughtful,twisty,tense", 60,
    "Самостоятельные истории о том, куда могут завести технологии.", "Standalone stories about where technology might take us."),
  add("fleabag", "series", "Дрянь", "Fleabag", 2016, "Phoebe Waller-Bridge", "Phoebe Waller-Bridge, Andrew Scott", "gb", "comedy,drama", "funny,melancholic,thoughtful", 27,
    "Остроумная и растерянная женщина разбирается с жизнью в Лондоне.", "A sharp, lost woman tries to sort out her life in London."),
  add("true-detective", "series", "Настоящий детектив", "True Detective", 2014, "Nic Pizzolatto, Cary Joji Fukunaga", "Matthew McConaughey, Woody Harrelson", "us", "detective,crime,drama", "atmospheric,mysterious,tense,thoughtful", 58,
    "Первый сезон: два детектива годами идут по следу ритуального убийцы.", "Season one: two detectives spend years on the trail of a ritual killer."),
  add("stranger-things", "series", "Очень странные дела", "Stranger Things", 2016, "The Duffer Brothers", "Millie Bobby Brown, Finn Wolfhard", "us", "scifi,horror,adventure", "mysterious,tense,cozy", 55,
    "Пропажа мальчика приводит друзей к секретным экспериментам и другому миру.", "A boy goes missing, leading his friends to secret experiments and another world."),

  // ───────── Книги ─────────
  add("master-margarita", "book", "Мастер и Маргарита", "The Master and Margarita", 1967, "Михаил Булгаков, Mikhail Bulgakov", "", "ru", "classic,fantasy", "mysterious,thoughtful,funny,atmospheric", 14,
    "Дьявол со свитой появляется в Москве, а рядом разворачивается история Мастера.", "The devil and his retinue arrive in Moscow alongside the story of the Master.", "2026-12-20"),
  add("solaris", "book", "Солярис", "Solaris", 1961, "Станислав Лем, Stanisław Lem", "", "pl", "scifi,classic", "thoughtful,mysterious,atmospheric,melancholic", 7,
    "Учёные изучают живой океан, который изучает их в ответ.", "Scientists study a living ocean that studies them back."),
  add("1984", "book", "1984", "Nineteen Eighty-Four", 1949, "George Orwell, Джордж Оруэлл", "", "gb", "classic,scifi", "thoughtful,tense,melancholic", 10,
    "Человек пытается сохранить себя под тотальным надзором.", "A man tries to stay himself under total surveillance."),
  add("little-prince", "book", "Маленький принц", "The Little Prince", 1943, "Antoine de Saint-Exupéry, Антуан де Сент-Экзюпери", "", "fr", "classic,family,fantasy", "cozy,thoughtful,light,inspiring", 2,
    "Лётчик встречает мальчика с другой планеты.", "A pilot meets a boy from another planet."),
  add("crime-punishment", "book", "Преступление и наказание", "Crime and Punishment", 1866, "Фёдор Достоевский, Fyodor Dostoevsky", "", "ru", "classic,drama,crime", "thoughtful,tense,melancholic", 20,
    "Бывший студент совершает убийство и остаётся наедине с совестью.", "A former student commits murder and is left alone with his conscience."),
  add("solitude", "book", "Сто лет одиночества", "One Hundred Years of Solitude", 1967, "Gabriel García Márquez, Габриэль Гарсиа Маркес", "", "co", "classic,drama,fantasy", "atmospheric,epic,melancholic", 15,
    "История семьи Буэндиа и городка Макондо на протяжении поколений.", "Generations of the Buendía family and the town of Macondo."),
  add("name-of-rose", "book", "Имя розы", "The Name of the Rose", 1980, "Umberto Eco, Умберто Эко", "", "it", "detective,history", "mysterious,atmospheric,thoughtful", 19,
    "Монах расследует череду смертей в средневековом аббатстве.", "A friar investigates a series of deaths in a medieval abbey."),
  add("and-then-none", "book", "И никого не стало", "And Then There Were None", 1939, "Agatha Christie, Агата Кристи", "", "gb", "detective,thriller,classic", "tense,twisty,mysterious", 6,
    "Десять незнакомцев на острове начинают погибать один за другим.", "Ten strangers on an island begin to die one by one."),
  add("hobbit", "book", "Хоббит", "The Hobbit", 1937, "J. R. R. Tolkien, Дж. Р. Р. Толкин", "", "gb", "fantasy,adventure,classic", "cozy,light,epic,inspiring", 10,
    "Домосед Бильбо отправляется в поход за сокровищами дракона.", "Home-loving Bilbo sets out after a dragon's treasure."),
  add("algernon", "book", "Цветы для Элджернона", "Flowers for Algernon", 1966, "Daniel Keyes, Дэниел Киз", "", "us", "scifi,drama", "thoughtful,melancholic", 9,
    "Дневник человека, чей интеллект резко растёт после эксперимента.", "The journal of a man whose intelligence soars after an experiment."),
  add("never-let-me-go", "book", "Не отпускай меня", "Never Let Me Go", 2005, "Kazuo Ishiguro, Кадзуо Исигуро", "", "gb", "drama,scifi,romance", "melancholic,thoughtful,mysterious", 9,
    "Воспоминания выпускницы закрытой школы, за которой скрывалась правда.", "A woman recalls a boarding school that hid a hard truth."),
  add("three-men", "book", "Трое в лодке, не считая собаки", "Three Men in a Boat", 1889, "Jerome K. Jerome, Джером К. Джером", "", "gb", "comedy,classic,adventure", "funny,light,cozy", 6,
    "Три друга и пёс плывут по Темзе, и всё идёт не по плану.", "Three friends and a dog row up the Thames, and little goes to plan."),
];

export function findDemoWork(id: string): Work | undefined {
  return WORKS.find((work) => work.id === id);
}
