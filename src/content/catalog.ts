import type { AreaContent, BranchSummary } from "./types";

export const areas: AreaContent[] = [
  {
    id: "yapay-zeka",
    name: "Yapay Zekâ",
    description: "Modelleri eğitmekten LLM uygulamalarına ve ajanlara kadar yapay zekâ ile ürün geliştirme.",
  },
  {
    id: "siber-guvenlik",
    name: "Siber Güvenlik",
    description: "Sistemleri saldırılara karşı korumak, açıkları bulmak ve olaylara müdahale etmek.",
  },
  {
    id: "aglar",
    name: "Ağlar",
    description: "Cihazların birbirine nasıl bağlandığı: tasarım, yönetim, otomasyon ve ağ güvenliği.",
  },
];

/** Yeni dal eklemek için buraya bir satır, içerik için branches/ altına bir dosya eklemek yeterli. */
export const branches: BranchSummary[] = [
  // Yapay Zekâ
  { id: "llm-uygulamalari", areaId: "yapay-zeka", name: "Üretken Yapay Zekâ / LLM Uygulamaları", shortDescription: "Chatbot, RAG, prompt mühendisliği: büyük dil modelleriyle gerçek uygulamalar.", popularity: "cok-populer" },
  { id: "yz-ajanlari", areaId: "yapay-zeka", name: "Yapay Zekâ Ajanları", shortDescription: "Araç kullanan, çok adımlı çalışan sistemler ve MCP.", popularity: "cok-populer" },
  { id: "mlops", areaId: "yapay-zeka", name: "Makine Öğrenmesi Mühendisliği / MLOps", shortDescription: "Model eğitimi, canlıya alma ve izleme.", popularity: "populer" },
  { id: "veri-bilimi", areaId: "yapay-zeka", name: "Veri Bilimi", shortDescription: "Veri analizi, istatistik ve tahmin modelleri.", popularity: "populer" },
  { id: "derin-ogrenme", areaId: "yapay-zeka", name: "Derin Öğrenme Araştırması", shortDescription: "Mimariler, eğitim yöntemleri ve makale okuma.", popularity: "nis" },
  { id: "bilgisayarli-goru", areaId: "yapay-zeka", name: "Bilgisayarlı Görü", shortDescription: "Sınıflandırma, nesne tespiti, tıbbi görüntüleme.", popularity: "populer" },
  { id: "dogal-dil-isleme", areaId: "yapay-zeka", name: "Doğal Dil İşleme", shortDescription: "Metin sınıflandırma, çeviri, duygu analizi.", popularity: "populer" },
  { id: "pekistirmeli-ogrenme", areaId: "yapay-zeka", name: "Pekiştirmeli Öğrenme ve Robotik", shortDescription: "Deneme-yanılma ile öğrenen sistemler ve robotlar.", popularity: "nis" },
  { id: "yz-guvenligi", areaId: "yapay-zeka", name: "Yapay Zekâ Güvenliği ve Etiği", shortDescription: "Model saldırıları, önyargı ve hizalama.", popularity: "yukselen" },
  // Siber Güvenlik
  { id: "sizma-testi", areaId: "siber-guvenlik", name: "Sızma Testi / Etik Hackerlık", shortDescription: "İzinli saldırılarla sistemlerdeki açıkları bulmak.", popularity: "cok-populer" },
  { id: "soc-analistligi", areaId: "siber-guvenlik", name: "SOC Analistliği / Mavi Takım", shortDescription: "Alarm izleme, tehdit tespiti ve savunma.", popularity: "cok-populer" },
  { id: "web-guvenligi", areaId: "siber-guvenlik", name: "Web Uygulama Güvenliği", shortDescription: "OWASP Top 10, bug bounty, güvenli kod.", popularity: "populer" },
  { id: "bulut-guvenligi", areaId: "siber-guvenlik", name: "Bulut Güvenliği", shortDescription: "AWS, Azure ve GCP ortamlarını güvenli kurmak.", popularity: "yukselen" },
  { id: "adli-bilisim", areaId: "siber-guvenlik", name: "Adli Bilişim ve Olay Müdahalesi", shortDescription: "Saldırı sonrası iz sürme ve kanıt toplama.", popularity: "populer" },
  { id: "zararli-yazilim", areaId: "siber-guvenlik", name: "Zararlı Yazılım Analizi ve Tersine Mühendislik", shortDescription: "Zararlı yazılımların nasıl çalıştığını çözmek.", popularity: "nis" },
  { id: "kriptografi", areaId: "siber-guvenlik", name: "Kriptografi", shortDescription: "Şifreleme, imza ve güvenli protokollerin temeli.", popularity: "nis" },
  { id: "grc", areaId: "siber-guvenlik", name: "Yönetişim, Risk ve Uyum (GRC)", shortDescription: "ISO 27001, KVKK ve risk yönetimi.", popularity: "populer" },
  // Ağlar
  { id: "ag-temelleri", areaId: "aglar", name: "Ağ Temelleri ve Yönetimi (CCNA)", shortDescription: "TCP/IP, yönlendirme, anahtarlama; CCNA seviyesi.", popularity: "cok-populer" },
  { id: "bulut-aglari", areaId: "aglar", name: "Bulut Ağları", shortDescription: "VPC, yük dengeleme, hibrit bağlantı.", popularity: "yukselen" },
  { id: "ag-otomasyonu", areaId: "aglar", name: "Ağ Otomasyonu / NetDevOps", shortDescription: "Python ve Ansible ile ağ yönetimini otomatikleştirmek.", popularity: "yukselen" },
  { id: "ag-guvenligi", areaId: "aglar", name: "Ağ Güvenliği", shortDescription: "Güvenlik duvarı, VPN, IDS/IPS.", popularity: "populer" },
  { id: "kablosuz-aglar", areaId: "aglar", name: "Kablosuz ve Mobil Ağlar", shortDescription: "Wi-Fi ve 5G teknolojileri.", popularity: "nis" },
  { id: "sdn", areaId: "aglar", name: "Yazılım Tanımlı Ağlar ve Ağ Sanallaştırma", shortDescription: "SDN, ağ sanallaştırma ve programlanabilir ağlar.", popularity: "nis" },
  { id: "veri-merkezi-aglari", areaId: "aglar", name: "Veri Merkezi Ağları", shortDescription: "Spine-leaf, yüksek hızlı veri merkezi tasarımı.", popularity: "nis" },
];

export const POPULARITY_LABEL = {
  "cok-populer": "Çok popüler",
  populer: "Popüler",
  yukselen: "Yükselen",
  nis: "Niş",
} as const;

export const LEVEL_LABEL = { baslangic: "Başlangıç", orta: "Orta", ileri: "İleri" } as const;
