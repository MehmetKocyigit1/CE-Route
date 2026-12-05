import type { BranchContent } from "../types";

const content: BranchContent = {
  branchId: "yz-ajanlari",
  topics: [
    {
      slug: "python-temelleri",
      title: "Ajanlar için Python temelleri",
      description:
        "Ajan kodunun çoğu Python ile yazılır. Fonksiyonlar, sınıflar, sanal ortam, paket kurulumu ve async/await yeterli.",
      level: "baslangic",
      estimatedHours: 10,
      subtasks: [
        "Sanal ortam (venv/uv) kur ve paket yönet",
        "Fonksiyon, sınıf, tip ipuçları (type hints) alıştırması",
        "async/await ile aynı anda birkaç istek atan küçük bir betik yaz",
        "JSON okuma/yazma ve .env ile gizli değer yönetimi",
      ],
      resources: [
        { title: "Python resmi eğitimi", url: "https://docs.python.org/3/tutorial/", type: "dokuman" },
        { title: "roadmap.sh Python yol haritası", url: "https://roadmap.sh/python", type: "pratik" },
      ],
      questions: [
        {
          question: "Python'da `await` anahtar kelimesi nerede kullanılabilir?",
          options: ["Her fonksiyonda", "Yalnızca `async def` ile tanımlanmış fonksiyonların içinde", "Yalnızca sınıflarda", "Yalnızca döngülerde"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "http-ve-api",
      title: "HTTP, REST API ve JSON",
      description: "Ajanlar dış dünyaya API'lerle bağlanır. İstek/yanıt, durum kodları, kimlik doğrulama ve JSON şeması.",
      level: "baslangic",
      estimatedHours: 6,
      prerequisites: ["python-temelleri"],
      subtasks: [
        "GET/POST farkı ve durum kodlarını (200, 401, 429, 500) öğren",
        "Bir açık API'ye Python ile istek at, yanıtı işle",
        "API anahtarını başlıkta (header) gönder",
        "JSON Schema ile bir veri yapısını tanımla",
      ],
      resources: [
        { title: "MDN: HTTP'ye genel bakış", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", type: "dokuman" },
        { title: "JSON Schema başlangıç rehberi", url: "https://json-schema.org/learn/getting-started-step-by-step", type: "dokuman" },
      ],
      questions: [
        {
          question: "HTTP 429 durum kodu ne anlama gelir?",
          options: ["Bulunamadı", "Yetkisiz", "Çok fazla istek (hız sınırı)", "Sunucu hatası"],
          correctIndex: 2,
        },
      ],
    },
    {
      slug: "llm-temelleri",
      title: "LLM nasıl çalışır?",
      description:
        "Token, bağlam penceresi, sıcaklık (temperature), sistem mesajı ve modelin neden 'uydurduğu'. Ajan davranışını anlamanın temeli.",
      level: "baslangic",
      estimatedHours: 6,
      subtasks: [
        "Token ve bağlam penceresi kavramlarını öğren",
        "Temperature değerini değiştirip aynı soruyu birkaç kez sor",
        "Sistem mesajı ile kullanıcı mesajı farkını dene",
        "Halüsinasyon örnekleri bul ve nedenini not al",
      ],
      resources: [
        { title: "Hugging Face LLM kursu", url: "https://huggingface.co/learn/llm-course", type: "kurs" },
        { title: "Andrej Karpathy: Let's build GPT", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", type: "video" },
      ],
      questions: [
        {
          question: "Temperature değerini düşürmek genellikle ne sağlar?",
          options: ["Daha uzun yanıt", "Daha tutarlı, daha az rastgele yanıt", "Daha hızlı yanıt", "Daha büyük bağlam penceresi"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "llm-api",
      title: "LLM API'lerini kullanmak",
      description: "Claude ve OpenAI API'leriyle mesaj gönderme, akış (streaming), hata ve hız sınırı yönetimi, maliyet hesabı.",
      level: "baslangic",
      estimatedHours: 6,
      prerequisites: ["http-ve-api", "llm-temelleri"],
      subtasks: [
        "Bir API anahtarı al ve ilk mesajı gönder",
        "Yanıtı akış (streaming) olarak ekrana bas",
        "Hata ve 429 durumunda yeniden deneme (retry) ekle",
        "Token kullanımından maliyet hesaplayan küçük bir fonksiyon yaz",
      ],
      resources: [
        { title: "Claude Platform belgeleri", url: "https://platform.claude.com/docs", type: "dokuman" },
        { title: "OpenAI API belgeleri", url: "https://platform.openai.com/docs", type: "dokuman" },
      ],
      questions: [
        {
          question: "Streaming (akış) yanıtın temel faydası nedir?",
          options: ["Daha ucuzdur", "Kullanıcı yanıtın ilk kısmını beklemeden görür", "Daha doğru yanıt verir", "Bağlam penceresini büyütür"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "prompt-tasarimi",
      title: "Ajanlar için prompt tasarımı",
      description: "Açık talimat, örnekler, rol, adım adım düşünme ve yapılandırılmış çıktı isteme.",
      level: "baslangic",
      estimatedHours: 5,
      prerequisites: ["llm-temelleri"],
      subtasks: [
        "Aynı görevi belirsiz ve açık talimatla dene, farkı not al",
        "Birkaç örnekli (few-shot) prompt yaz",
        "Modelden JSON formatında çıktı iste ve doğrula",
        "Bir sistem prompt'unu XML etiketleriyle bölümlere ayır",
      ],
      resources: [
        { title: "Claude prompt mühendisliği rehberi", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview", type: "dokuman" },
        { title: "Prompt Engineering Guide", url: "https://www.promptingguide.ai", type: "dokuman" },
      ],
      questions: [
        {
          question: "Few-shot prompt ne demektir?",
          options: ["Çok kısa prompt", "Prompt içinde birkaç örnek giriş-çıkış vermek", "Modeli birkaç kez çağırmak", "Düşük temperature kullanmak"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "arac-kullanimi",
      title: "Araç kullanımı (tool use / function calling)",
      description:
        "Modele fonksiyon tanımları verip onları çağırmasını sağlamak. Ajanların temel yapı taşı.",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["llm-api", "prompt-tasarimi"],
      subtasks: [
        "Bir araç tanımını (ad, açıklama, giriş şeması) yaz",
        "Modelin araç çağrısını yakala, aracı çalıştır, sonucu geri gönder",
        "İki araçlı (ör. hava durumu + takvim) bir örnek kur",
        "Araç hatalarını modele anlaşılır şekilde döndür",
      ],
      resources: [
        { title: "Claude belgeleri: araç kullanımı", url: "https://platform.claude.com/docs", type: "dokuman" },
        { title: "Hugging Face Agents Course", url: "https://huggingface.co/learn/agents-course", type: "kurs" },
      ],
      questions: [
        {
          question: "Tool use akışında aracı kim çalıştırır?",
          options: ["Model kendi sunucusunda çalıştırır", "Uygulamanın kodu çalıştırır, sonucu modele geri verir", "Kullanıcı elle çalıştırır", "Araçlar çalışmaz, sadece metin üretilir"],
          correctIndex: 1,
          explanation: "Model sadece hangi aracı hangi girdiyle çağırmak istediğini söyler; çalıştırmak uygulamanın işidir.",
        },
      ],
    },
    {
      slug: "ajan-donguleri",
      title: "Ajan döngüsü ve tasarım kalıpları",
      description:
        "Düşün → araç çağır → gözlemle döngüsü (ReAct), zincirleme, yönlendirme, paralel çalışma, değerlendirici-iyileştirici. Ne zaman ajan, ne zaman basit iş akışı?",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["arac-kullanimi"],
      subtasks: [
        "'Building effective agents' yazısını oku, kalıpları listele",
        "Çerçeve kullanmadan basit bir ajan döngüsü yaz",
        "Durma koşulu ve en fazla adım sınırı ekle",
        "Aynı işi sabit iş akışı ve ajan olarak yapıp karşılaştır",
      ],
      resources: [
        { title: "Anthropic: Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents", type: "dokuman" },
        { title: "roadmap.sh AI Agents", url: "https://roadmap.sh/ai-agents", type: "pratik" },
      ],
      questions: [
        {
          question: "ReAct yaklaşımının özü nedir?",
          options: ["Modeli yeniden eğitmek", "Akıl yürütme ve eylemi (araç çağrısı) dönüşümlü yapmak", "Sadece arama motoru kullanmak", "Yanıtı React ile göstermek"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "mcp",
      title: "Model Context Protocol (MCP)",
      description:
        "Araçları ve verileri yapay zekâ uygulamalarına standart şekilde bağlayan protokol. Sunucu, istemci, araç, kaynak, prompt kavramları.",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["arac-kullanimi"],
      subtasks: [
        "MCP mimarisini (host, istemci, sunucu) öğren",
        "Hazır bir MCP sunucusunu Claude uygulamasına bağla",
        "Python veya TypeScript SDK ile iki araçlı kendi MCP sunucunu yaz",
        "stdio ve Streamable HTTP taşıma farkını not al",
      ],
      resources: [
        { title: "Model Context Protocol belgeleri", url: "https://modelcontextprotocol.io", type: "dokuman" },
      ],
      questions: [
        {
          question: "MCP sunucusu temel olarak ne sunar?",
          options: ["Yeni bir dil modeli", "Araçlar, kaynaklar ve prompt şablonları", "Sadece veritabanı", "Kullanıcı arayüzü"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "bellek-ve-baglam",
      title: "Bellek ve bağlam yönetimi",
      description: "Kısa süreli (konuşma) ve uzun süreli bellek, özetleme, bağlam penceresini verimli kullanma.",
      level: "orta",
      estimatedHours: 6,
      prerequisites: ["ajan-donguleri"],
      subtasks: [
        "Uzun konuşmayı özetleyerek bağlamı küçült",
        "Kullanıcı tercihlerini dosya/veritabanında tutan basit bellek ekle",
        "Gereksiz araç çıktılarını kırpma stratejisi dene",
      ],
      resources: [
        { title: "Anthropic: Effective context engineering for AI agents", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", type: "dokuman" },
      ],
      questions: [
        {
          question: "Bağlam penceresi dolmak üzereyken en yaygın çözüm hangisidir?",
          options: ["Modeli değiştirmek", "Eski mesajları özetlemek veya kırpmak", "Temperature'ı artırmak", "Hiçbir şey; model otomatik büyütür"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "rag-ajanlar-icin",
      title: "Ajanlar için bilgi getirme (RAG)",
      description: "Embedding, vektör arama ve ajanın aracı olarak arama yapması (agentic search).",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["arac-kullanimi"],
      optional: true,
      subtasks: [
        "Embedding nedir, benzerlik nasıl ölçülür öğren",
        "Belgeleri parçalara bölüp bir vektör veritabanına koy",
        "Arama işlevini ajanın aracı olarak tanımla",
      ],
      resources: [
        { title: "Sentence Transformers belgeleri", url: "https://www.sbert.net", type: "dokuman" },
      ],
      questions: [
        {
          question: "RAG'de embedding ne işe yarar?",
          options: ["Metni şifreler", "Metni anlamına göre karşılaştırılabilir sayılara çevirir", "Modeli eğitir", "Metni çevirir"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ajan-cerceveleri",
      title: "Ajan çerçeveleri",
      description:
        "LangGraph, OpenAI Agents SDK, Claude Agent SDK gibi çerçeveler: ne kazandırır, ne gizler? Birini seçip derinleşme.",
      level: "orta",
      estimatedHours: 10,
      prerequisites: ["ajan-donguleri"],
      subtasks: [
        "İki çerçevenin 'hello agent' örneğini çalıştır",
        "Kendi yazdığın ajanı bir çerçeveye taşı",
        "Çerçevenin durum (state) ve araç yönetimini incele",
      ],
      resources: [
        { title: "LangChain / LangGraph belgeleri", url: "https://docs.langchain.com", type: "dokuman" },
        { title: "OpenAI Agents SDK (Python)", url: "https://github.com/openai/openai-agents-python", type: "dokuman" },
      ],
      questions: [
        {
          question: "Bir ajan çerçevesinin en büyük riski nedir?",
          options: ["Çok hızlı olması", "Alttaki prompt ve çağrıları gizleyip hata ayıklamayı zorlaştırması", "Ücretli olması", "Python gerektirmesi"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "coklu-ajan",
      title: "Çoklu ajan sistemleri",
      description: "Yönetici-çalışan (orchestrator-worker), alt ajanlar, görev devri ve ajanlar arası iletişim.",
      level: "ileri",
      estimatedHours: 8,
      prerequisites: ["ajan-cerceveleri", "bellek-ve-baglam"],
      subtasks: [
        "Bir yönetici ajan + iki uzman alt ajan kur",
        "Alt ajanların sonuçlarını birleştir",
        "Tek ajanla karşılaştırıp maliyet/kalite farkını ölç",
      ],
      resources: [
        { title: "Anthropic: How we built our multi-agent research system", url: "https://www.anthropic.com/engineering/multi-agent-research-system", type: "dokuman" },
      ],
      questions: [
        {
          question: "Çoklu ajan kullanmanın tipik dezavantajı nedir?",
          options: ["Daha az token harcar", "Daha fazla token ve koordinasyon karmaşıklığı", "Paralel çalışamaz", "Araç kullanamaz"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "degerlendirme",
      title: "Ajan değerlendirme (eval) ve gözlemlenebilirlik",
      description: "Ajanın doğru çalıştığını ölçmek: test senaryoları, LLM-hakem, iz (trace) kaydı, maliyet ve gecikme takibi.",
      level: "ileri",
      estimatedHours: 8,
      prerequisites: ["ajan-donguleri"],
      subtasks: [
        "10 test senaryosu ve beklenen sonuçlarını yaz",
        "Otomatik puanlayan bir eval betiği kur",
        "Her adımın girdi/çıktısını kaydeden basit iz (trace) ekle",
      ],
      resources: [
        { title: "Anthropic: Demystifying evals for AI agents", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", type: "dokuman" },
      ],
      questions: [
        {
          question: "LLM-hakem (LLM-as-judge) yöntemi nedir?",
          options: ["Modelin kendi kendini eğitmesi", "Bir modelin başka bir modelin çıktısını ölçütlere göre puanlaması", "İnsan değerlendirmesi", "Birim testi"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "guvenlik",
      title: "Ajan güvenliği",
      description: "Prompt enjeksiyonu, araç izinleri, insan onayı, gizli bilgi sızıntısı ve sandbox.",
      level: "ileri",
      estimatedHours: 6,
      prerequisites: ["arac-kullanimi"],
      subtasks: [
        "OWASP LLM Top 10 listesini oku",
        "Kendi ajanına dolaylı prompt enjeksiyonu dene",
        "Riskli araçlara insan onayı adımı ekle",
      ],
      resources: [
        { title: "OWASP Top 10 for LLM Applications", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", type: "dokuman" },
      ],
      questions: [
        {
          question: "Dolaylı prompt enjeksiyonu nedir?",
          options: ["Kullanıcının doğrudan kötü komut yazması", "Ajanın okuduğu web sayfası/dosya içine gizlenmiş talimatlar", "Modelin yavaşlaması", "API anahtarının çalınması"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "canliya-alma",
      title: "Ajanı canlıya almak",
      description: "Ajanı bir API veya uzak MCP sunucusu olarak yayınlamak; kimlik doğrulama, hız sınırı, maliyet kontrolü.",
      level: "ileri",
      estimatedHours: 8,
      prerequisites: ["mcp", "degerlendirme"],
      subtasks: [
        "Ajanını FastAPI veya Next.js ile bir uç noktaya sar",
        "Uzak MCP sunucusu olarak yayınla",
        "Kullanıcı başına hız ve harcama sınırı koy",
        "Bitirme projesi: kendi işine yarayan bir ajan yap",
      ],
      resources: [
        { title: "FastAPI belgeleri", url: "https://fastapi.tiangolo.com", type: "dokuman" },
        { title: "MCP: uzak sunucular", url: "https://modelcontextprotocol.io", type: "dokuman" },
      ],
      questions: [
        {
          question: "Canlıdaki bir ajanda maliyeti kontrol altında tutmanın en doğrudan yolu hangisidir?",
          options: ["Daha uzun prompt", "Kullanıcı başına token/istek sınırı ve en fazla adım sayısı", "Temperature'ı artırmak", "Loglamayı kapatmak"],
          correctIndex: 1,
        },
      ],
    },
  ],
};

export default content;
