import type { BranchContent } from "../types";

const content: BranchContent = {
  branchId: "llm-uygulamalari",
  topics: [
    {
      slug: "python-ve-api",
      title: "Python ve API temelleri",
      description: "LLM uygulamaları için gereken Python: paketler, sanal ortam, HTTP istekleri, JSON, .env ile gizli değerler.",
      level: "baslangic",
      estimatedHours: 10,
      subtasks: [
        "Sanal ortam kur, requests/httpx ile bir API'ye istek at",
        "JSON yanıtı işleyip dosyaya yaz",
        "API anahtarını .env dosyasından oku",
        "async ile birden çok isteği aynı anda gönder",
      ],
      resources: [
        { title: "Python resmi eğitimi", url: "https://docs.python.org/3/tutorial/", type: "dokuman" },
        { title: "MDN: HTTP'ye genel bakış", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", type: "dokuman" },
      ],
      questions: [
        {
          question: "API anahtarını kodun içine yazmak yerine nerede tutmak gerekir?",
          options: ["Kodda yorum satırında", "Ortam değişkeninde / .env dosyasında (Git'e eklenmeden)", "README dosyasında", "Tarayıcıda"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "llm-temelleri",
      title: "LLM'lerin çalışma mantığı",
      description: "Transformer'ın kabaca nasıl çalıştığı, token, bağlam penceresi, temperature, sistem mesajı, halüsinasyon.",
      level: "baslangic",
      estimatedHours: 8,
      subtasks: [
        "Illustrated Transformer yazısını oku",
        "Bir tokenizer ile Türkçe ve İngilizce metnin token sayısını karşılaştır",
        "Temperature ve max_tokens ile denemeler yap",
      ],
      resources: [
        { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", type: "dokuman" },
        { title: "Hugging Face LLM kursu", url: "https://huggingface.co/learn/llm-course", type: "kurs" },
      ],
      questions: [
        {
          question: "Aynı metin Türkçe yazıldığında İngilizceye göre genellikle ne olur?",
          options: ["Daha az token tutar", "Daha çok token tutar", "Token sayısı aynıdır", "Tokenlara bölünmez"],
          correctIndex: 1,
          explanation: "Çoğu tokenizer İngilizce ağırlıklı eğitildiği için Türkçe kelimeler daha çok parçaya bölünür.",
        },
      ],
    },
    {
      slug: "prompt-muhendisligi",
      title: "Prompt mühendisliği",
      description: "Açık talimat, rol, örnekler, adım adım düşünme, yapılandırılmış çıktı ve prompt şablonları.",
      level: "baslangic",
      estimatedHours: 8,
      prerequisites: ["llm-temelleri"],
      subtasks: [
        "Aynı görev için 3 farklı prompt yazıp sonuçları karşılaştır",
        "Few-shot örneklerle sınıflandırma yaptır",
        "Modelden JSON çıktı al ve şema ile doğrula",
        "Kendi prompt şablon kütüphaneni oluştur",
      ],
      resources: [
        { title: "Claude prompt mühendisliği rehberi", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview", type: "dokuman" },
        { title: "Prompt Engineering Guide", url: "https://www.promptingguide.ai", type: "dokuman" },
        { title: "roadmap.sh Prompt Engineering", url: "https://roadmap.sh/prompt-engineering", type: "pratik" },
      ],
      questions: [
        {
          question: "Modelden güvenilir şekilde JSON almak için en iyi yaklaşım hangisi?",
          options: ["Sadece 'JSON ver' demek", "Şemayı vermek, yapılandırılmış çıktı özelliğini kullanmak ve sonucu doğrulamak", "Temperature'ı 2 yapmak", "Çıktıyı elle düzeltmek"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "llm-api-kullanimi",
      title: "LLM API'leri ile uygulama",
      description: "Claude ve OpenAI API'leri: mesaj geçmişi, streaming, hata yönetimi, maliyet ve model seçimi.",
      level: "baslangic",
      estimatedHours: 8,
      prerequisites: ["python-ve-api", "prompt-muhendisligi"],
      subtasks: [
        "Komut satırında çalışan bir sohbet botu yaz (geçmişi tutan)",
        "Streaming yanıt ekle",
        "Hız sınırı ve hata durumunda yeniden deneme ekle",
        "Küçük ve büyük model arasında maliyet/kalite karşılaştırması yap",
      ],
      resources: [
        { title: "Claude Platform belgeleri", url: "https://platform.claude.com/docs", type: "dokuman" },
        { title: "OpenAI API belgeleri", url: "https://platform.openai.com/docs", type: "dokuman" },
      ],
      questions: [
        {
          question: "Sohbet botu önceki mesajları nasıl 'hatırlar'?",
          options: ["Model otomatik hatırlar", "Uygulama her istekte önceki mesajları tekrar gönderir", "Tarayıcı çerezleriyle", "Hatırlayamaz"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "chatbot-arayuzu",
      title: "Sohbet arayüzü (web)",
      description: "LLM'i bir web arayüzüne bağlamak: Streamlit/Gradio ile hızlı, Next.js ile ürün seviyesinde.",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["llm-api-kullanimi"],
      subtasks: [
        "Gradio veya Streamlit ile hızlı bir sohbet ekranı yap",
        "Yanıtları akış halinde ekrana getir",
        "Konuşmaları kaydet ve tekrar aç",
      ],
      resources: [
        { title: "Gradio belgeleri", url: "https://www.gradio.app/docs", type: "dokuman" },
        { title: "Streamlit belgeleri", url: "https://docs.streamlit.io", type: "dokuman" },
      ],
      questions: [
        {
          question: "Sunucudan tarayıcıya akış (streaming) yanıt göndermede sık kullanılan yöntem hangisidir?",
          options: ["FTP", "Server-Sent Events (SSE)", "E-posta", "SMTP"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "embedding",
      title: "Embedding ve anlamsal arama",
      description: "Metni vektöre çevirme, kosinüs benzerliği, anlamsal arama ve kümeleme.",
      level: "orta",
      estimatedHours: 6,
      prerequisites: ["llm-temelleri", "python-ve-api"],
      subtasks: [
        "Bir embedding modeliyle cümleleri vektöre çevir",
        "Kosinüs benzerliği ile en yakın cümleleri bul",
        "Küçük bir 'anlamsal arama' betiği yaz",
      ],
      resources: [
        { title: "Sentence Transformers belgeleri", url: "https://www.sbert.net", type: "dokuman" },
      ],
      questions: [
        {
          question: "İki embedding vektörünün benzerliği genelde nasıl ölçülür?",
          options: ["Uzunluklarının toplamı", "Kosinüs benzerliği", "Karakter sayısı", "Alfabetik sıra"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "rag",
      title: "RAG (bilgi getirerek yanıt üretme)",
      description: "Belgeleri parçalama, vektör veritabanı, arama, yeniden sıralama ve kaynak göstererek yanıt üretme.",
      level: "orta",
      estimatedHours: 12,
      prerequisites: ["embedding", "llm-api-kullanimi"],
      subtasks: [
        "PDF/Markdown belgeleri parçalara böl (chunking)",
        "Parçaları bir vektör veritabanına (Chroma, pgvector vb.) koy",
        "Soru gelince ilgili parçaları getirip modele ver",
        "Yanıtta kaynak gösterimi ekle",
        "Hibrit arama (anahtar kelime + vektör) dene",
      ],
      resources: [
        { title: "LangChain belgeleri (RAG)", url: "https://docs.langchain.com", type: "dokuman" },
        { title: "Chroma belgeleri", url: "https://docs.trychroma.com", type: "dokuman" },
      ],
      questions: [
        {
          question: "RAG'de parça (chunk) boyutu çok büyük seçilirse ne olur?",
          options: ["Arama daha isabetli olur", "Alakasız metin de gelir, bağlam boşa harcanır", "Model daha hızlı olur", "Fark etmez"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "yapilandirilmis-cikti",
      title: "Yapılandırılmış çıktı ve bilgi çıkarma",
      description: "Metinden veri çıkarma (fatura, CV, form), JSON şeması, Pydantic ile doğrulama.",
      level: "orta",
      estimatedHours: 6,
      prerequisites: ["prompt-muhendisligi", "llm-api-kullanimi"],
      subtasks: [
        "Pydantic ile bir veri modeli tanımla",
        "Serbest metinden bu modele uygun veri çıkar",
        "Hatalı çıktıda otomatik düzeltme isteği ekle",
      ],
      resources: [
        { title: "Pydantic belgeleri", url: "https://docs.pydantic.dev", type: "dokuman" },
      ],
      questions: [
        {
          question: "Pydantic'in bu iş akışındaki görevi nedir?",
          options: ["Modeli eğitmek", "Gelen verinin beklenen yapıya uyduğunu doğrulamak", "Embedding üretmek", "Arayüz çizmek"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "arac-kullanimi",
      title: "Araç kullanımı ve basit ajanlar",
      description: "Function calling ile modelin hesap makinesi, arama veya veritabanı gibi araçları kullanması.",
      level: "orta",
      estimatedHours: 6,
      prerequisites: ["yapilandirilmis-cikti"],
      subtasks: [
        "Bir araç tanımla ve modelin çağırmasını sağla",
        "RAG aramasını araç olarak sun",
        "Çok adımlı basit bir görev çözdür",
      ],
      resources: [
        { title: "Anthropic: Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents", type: "dokuman" },
        { title: "Hugging Face Agents Course", url: "https://huggingface.co/learn/agents-course", type: "kurs" },
      ],
      questions: [
        {
          question: "Function calling'de model ne üretir?",
          options: ["Aracın sonucunu", "Çağrılacak aracın adı ve parametreleri", "Python kodu", "Hiçbir şey"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "degerlendirme",
      title: "LLM uygulamalarını değerlendirme",
      description: "Test veri seti, otomatik metrikler, LLM-hakem, RAG metrikleri (bağlam isabeti, sadakat).",
      level: "ileri",
      estimatedHours: 8,
      prerequisites: ["rag"],
      subtasks: [
        "20 soruluk bir test seti hazırla",
        "RAG sisteminin doğruluğunu otomatik ölç",
        "Prompt değişikliğinden önce/sonra karşılaştırma yap",
      ],
      resources: [
        { title: "Ragas belgeleri", url: "https://docs.ragas.io", type: "dokuman" },
      ],
      questions: [
        {
          question: "RAG'de 'sadakat' (faithfulness) metriği neyi ölçer?",
          options: ["Yanıtın hızını", "Yanıtın getirilen kaynaklara dayanıp dayanmadığını", "Kullanıcı memnuniyetini", "Token sayısını"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ince-ayar",
      title: "İnce ayar (fine-tuning) ve açık modeller",
      description: "Ne zaman prompt, ne zaman RAG, ne zaman ince ayar? LoRA, açık modelleri yerelde çalıştırma.",
      level: "ileri",
      estimatedHours: 10,
      prerequisites: ["degerlendirme"],
      optional: true,
      subtasks: [
        "Açık bir modeli yerelde çalıştır (Ollama vb.)",
        "Küçük bir veri setiyle LoRA ince ayarı dene",
        "İnce ayarlı ve prompt'lu sonucu karşılaştır",
      ],
      resources: [
        { title: "Hugging Face PEFT belgeleri", url: "https://huggingface.co/docs/peft", type: "dokuman" },
        { title: "Ollama", url: "https://ollama.com", type: "pratik" },
      ],
      questions: [
        {
          question: "LoRA'nın temel avantajı nedir?",
          options: ["Modeli sıfırdan eğitir", "Az sayıda ek parametre eğiterek ucuz ince ayar sağlar", "Daha büyük bağlam penceresi", "Embedding üretir"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "guvenlik-ve-maliyet",
      title: "Güvenlik, maliyet ve canlıya alma",
      description: "Prompt enjeksiyonu, kişisel veri, önbellekleme, maliyet takibi, hız sınırı ve yayına alma.",
      level: "ileri",
      estimatedHours: 8,
      prerequisites: ["chatbot-arayuzu", "rag"],
      subtasks: [
        "OWASP LLM Top 10'u kendi uygulamana uygula",
        "Prompt önbellekleme (caching) ile maliyeti düşür",
        "Kullanıcı başına harcama sınırı ekle",
        "Bitirme projesi: kendi belgelerinle çalışan bir RAG asistanını yayına al",
      ],
      resources: [
        { title: "OWASP Top 10 for LLM Applications", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", type: "dokuman" },
        { title: "roadmap.sh AI Engineer", url: "https://roadmap.sh/ai-engineer", type: "pratik" },
      ],
      questions: [
        {
          question: "Prompt caching en çok hangi durumda maliyeti düşürür?",
          options: ["Her istekte tamamen farklı prompt", "Uzun ve tekrar eden sistem prompt'u / belge bağlamı", "Çok kısa sorular", "Streaming kapalıyken"],
          correctIndex: 1,
        },
      ],
    },
  ],
};

export default content;
