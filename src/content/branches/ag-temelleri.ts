import type { BranchContent } from "../types";

/**
 * CCNA 200-301 sınav konularına göre hazırlandı.
 * v1.1 sınavı 2 Şubat 2027'ye kadar, v2.0 ise 3 Şubat 2027'den itibaren geçerli.
 * v2.0 alanları: Altyapı ve bağlantı %25, Anahtarlama ve erişim %25, IP yönlendirme %20,
 * Ağ hizmetleri ve güvenlik %20, YZ + ağ işletimi ve yönetimi %10.
 */
const content: BranchContent = {
  branchId: "ag-temelleri",
  topics: [
    {
      slug: "ag-modelleri",
      title: "Ağ modelleri: OSI ve TCP/IP",
      description: "Katmanlar, kapsülleme, ağ cihazları (switch, router, firewall, AP) ve topolojiler.",
      level: "baslangic",
      estimatedHours: 6,
      subtasks: [
        "OSI ve TCP/IP katmanlarını ve görevlerini çıkar",
        "Bir web isteğinin kapsüllenmesini katman katman çiz",
        "Switch, router, firewall, erişim noktası farklarını not al",
        "Packet Tracer'ı kur ve ilk iki bilgisayarlık ağı yap",
      ],
      resources: [
        { title: "Cisco Networking Academy (Packet Tracer dahil)", url: "https://www.netacad.com", type: "kurs" },
        { title: "Jeremy's IT Lab (ücretsiz CCNA dersleri)", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "Router hangi OSI katmanında çalışır?",
          options: ["1. Fiziksel", "2. Veri bağı", "3. Ağ", "7. Uygulama"],
          correctIndex: 2,
        },
      ],
    },
    {
      slug: "fiziksel-katman",
      title: "Kablolama ve arayüzler",
      description: "Bakır ve fiber kablolar, arayüz hızları, çift yönlülük (duplex), arayüz hataları ve sorun giderme.",
      level: "baslangic",
      estimatedHours: 4,
      prerequisites: ["ag-modelleri"],
      subtasks: [
        "UTP kategorileri ve fiber türlerini (tek mod/çok mod) karşılaştır",
        "show interfaces çıktısındaki hata sayaçlarını yorumla",
        "Duplex uyumsuzluğu belirtilerini öğren",
      ],
      resources: [
        { title: "Jeremy's IT Lab", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "Bir arayüzde çok sayıda 'late collision' görmek genelde neye işaret eder?",
          options: ["IP çakışması", "Duplex uyumsuzluğu", "DNS hatası", "VLAN yanlış"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ipv4-alt-aglar",
      title: "IPv4 adresleme ve alt ağlara bölme (subnetting)",
      description: "İkilik sayı, alt ağ maskesi, CIDR, VLSM, özel adresler. CCNA'nın en çok pratik isteyen konusu.",
      level: "baslangic",
      estimatedHours: 12,
      prerequisites: ["ag-modelleri"],
      subtasks: [
        "İkilik-ondalık dönüşümü hızlı yapmayı çalış",
        "Bir ağı /26, /27, /28 alt ağlara böl",
        "VLSM ile farklı büyüklükte alt ağlar tasarla",
        "Her gün 10 subnetting sorusu çöz (bir hafta boyunca)",
      ],
      resources: [
        { title: "Flackbox: subnetting alıştırmaları", url: "https://www.flackbox.com/subnetting-practice-questions", type: "pratik" },
        { title: "RFC 1918: Özel IPv4 adresleri", url: "https://datatracker.ietf.org/doc/html/rfc1918", type: "dokuman" },
      ],
      questions: [
        {
          question: "192.168.10.0/26 ağında kaç kullanılabilir host adresi vardır?",
          options: ["30", "62", "64", "126"],
          correctIndex: 1,
          explanation: "/26 → 6 host biti → 2^6 = 64, ağ ve yayın adresi çıkınca 62.",
        },
        {
          question: "172.16.5.130/25 adresinin ağ adresi nedir?",
          options: ["172.16.5.0", "172.16.5.128", "172.16.5.130", "172.16.0.0"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ipv6",
      title: "IPv6 adresleme",
      description: "IPv6 adres yazımı ve kısaltma, global unicast, link-local, unique local, SLAAC ve EUI-64.",
      level: "baslangic",
      estimatedHours: 6,
      prerequisites: ["ipv4-alt-aglar"],
      subtasks: [
        "IPv6 adreslerini kısaltma/açma alıştırması yap",
        "Adres türlerini (GUA, LLA, ULA) ayırt et",
        "Packet Tracer'da IPv6 adresli bir ağ kur",
      ],
      resources: [
        { title: "RFC 8200: IPv6", url: "https://datatracker.ietf.org/doc/html/rfc8200", type: "dokuman" },
      ],
      questions: [
        {
          question: "FE80::/10 ile başlayan IPv6 adresi hangi türdür?",
          options: ["Global unicast", "Link-local", "Multicast", "Unique local"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "cisco-ios",
      title: "Cisco IOS ve temel cihaz yapılandırma",
      description: "CLI modları, temel ayarlar, yapılandırmayı kaydetme, SSH ile güvenli yönetim, CDP/LLDP ile komşu keşfi.",
      level: "baslangic",
      estimatedHours: 6,
      prerequisites: ["ag-modelleri"],
      subtasks: [
        "Kullanıcı, ayrıcalıklı ve yapılandırma modlarını öğren",
        "Hostname, şifre, banner ayarla ve kaydet",
        "SSH ile uzaktan yönetimi aç",
        "CDP/LLDP ile komşu cihazları ve topolojiyi doğrula",
      ],
      resources: [
        { title: "Cisco Networking Academy", url: "https://www.netacad.com", type: "kurs" },
      ],
      questions: [
        {
          question: "Çalışan yapılandırmayı kalıcı hale getiren komut hangisidir?",
          options: ["show running-config", "copy running-config startup-config", "reload", "erase startup-config"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "anahtarlama-vlan",
      title: "Anahtarlama, VLAN ve trunk",
      description: "Switch nasıl iletir, VLAN'lar, 802.1Q trunk, native VLAN, VLAN'lar arası yönlendirme (router-on-a-stick, SVI).",
      level: "orta",
      estimatedHours: 10,
      prerequisites: ["cisco-ios", "ipv4-alt-aglar"],
      subtasks: [
        "Üç VLAN'lı bir switch yapılandır",
        "İki switch arasında trunk kur",
        "Router-on-a-stick ile VLAN'lar arası yönlendirme yap",
        "Katman 3 switch'te SVI ile aynı işi yap",
      ],
      resources: [
        { title: "Jeremy's IT Lab", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "802.1Q trunk'ta etiketsiz (untagged) giden VLAN hangisidir?",
          options: ["Yönetim VLAN'ı", "Native VLAN", "VLAN 4095", "Ses VLAN'ı"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "stp-etherchannel",
      title: "STP ve EtherChannel",
      description: "Döngüleri önleyen Spanning Tree (Rapid PVST+), PortFast, BPDU Guard ve bağlantı birleştirme (LACP).",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["anahtarlama-vlan"],
      subtasks: [
        "Kök köprü seçimini ve port rollerini çöz",
        "PortFast ve BPDU Guard'ı uç portlarda aç",
        "İki switch arasında LACP EtherChannel kur",
      ],
      resources: [
        { title: "Cisco Networking Academy", url: "https://www.netacad.com", type: "kurs" },
      ],
      questions: [
        {
          question: "STP'de kök köprü (root bridge) nasıl seçilir?",
          options: ["En yüksek IP adresi", "En düşük Bridge ID (öncelik + MAC)", "En çok portu olan", "Rastgele"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "yonlendirme-temelleri",
      title: "Yönlendirme temelleri ve statik yönlendirme",
      description: "Yönlendirme tablosu, en uzun önek eşleşmesi, yönetimsel mesafe, statik ve varsayılan rota (IPv4 ve IPv6).",
      level: "orta",
      estimatedHours: 8,
      prerequisites: ["ipv4-alt-aglar", "cisco-ios"],
      subtasks: [
        "show ip route çıktısını satır satır yorumla",
        "Üç router'lı ağda statik rotalar yaz",
        "Yedek (floating) statik rota ekle",
        "IPv6 statik rota yapılandır",
      ],
      resources: [
        { title: "Jeremy's IT Lab", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "Router, bir hedef için birden çok eşleşen rota bulursa hangisini seçer?",
          options: ["En düşük metrikli", "En uzun önek (en spesifik) eşleşmesi", "İlk eklenen", "Varsayılan rota"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ospf",
      title: "OSPF (tek alan)",
      description: "OSPFv2 komşuluk, DR/BDR seçimi, maliyet, router ID; IPv6 için OSPFv3.",
      level: "orta",
      estimatedHours: 10,
      prerequisites: ["yonlendirme-temelleri"],
      subtasks: [
        "Tek alanlı OSPFv2 kur ve komşulukları doğrula",
        "DR/BDR seçimini etkile (öncelik)",
        "Arayüz maliyetini değiştirip yolu değiştir",
        "OSPFv3 ile IPv6 yönlendirmesi yap",
      ],
      resources: [
        { title: "RFC 2328: OSPFv2", url: "https://datatracker.ietf.org/doc/html/rfc2328", type: "dokuman" },
      ],
      questions: [
        {
          question: "OSPF komşuluğunun kurulması için iki router'da hangisi aynı olmalıdır?",
          options: ["Router ID", "Hello/Dead zamanlayıcıları ve alan numarası", "Hostname", "Arayüz önceliği"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "fhrp",
      title: "Ağ geçidi yedekliliği (HSRP/VRRP)",
      description: "Birinci atlama yedeklilik protokolleri: sanal ağ geçidi, aktif/yedek router ve durum kontrolü.",
      level: "orta",
      estimatedHours: 4,
      prerequisites: ["ospf"],
      subtasks: [
        "HSRP ile iki router'da sanal ağ geçidi kur",
        "Aktif router'ı kapatıp geçişi gözle",
        "show standby çıktısını yorumla",
      ],
      resources: [
        { title: "Cisco Networking Academy", url: "https://www.netacad.com", type: "kurs" },
      ],
      questions: [
        {
          question: "HSRP'nin amacı nedir?",
          options: ["Yük dengelemek için DNS", "Bir router çökerse ağ geçidinin çalışmaya devam etmesi", "VLAN oluşturmak", "IP adresi dağıtmak"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "ip-hizmetleri",
      title: "IP hizmetleri: DHCP, DNS, NAT, NTP",
      description: "DHCP ve relay, DNS kayıtları, NAT/PAT, syslog, SNMP, SCP/SFTP ile dosya aktarımı.",
      level: "orta",
      estimatedHours: 10,
      prerequisites: ["yonlendirme-temelleri"],
      subtasks: [
        "Router'ı DHCP sunucusu yap, başka alt ağ için relay kur",
        "PAT ile iç ağı internete çıkar",
        "DNS kayıt türlerini (A, AAAA, CNAME, MX) öğren ve sorun gider",
        "Syslog seviyelerini ve SNMP'nin ne işe yaradığını not al",
      ],
      resources: [
        { title: "RFC 2131: DHCP", url: "https://datatracker.ietf.org/doc/html/rfc2131", type: "dokuman" },
        { title: "Jeremy's IT Lab", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "PAT (NAT overload) ne yapar?",
          options: ["Her iç adrese ayrı dış adres verir", "Birçok iç adresi port numaralarıyla tek dış adrese çevirir", "DNS çözer", "VLAN etiketler"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "guvenlik-temelleri",
      title: "Ağ güvenliği temelleri",
      description: "ACL'ler, port güvenliği, DHCP snooping, dinamik ARP denetimi, storm control, RA guard, AAA ve VPN kavramları.",
      level: "orta",
      estimatedHours: 10,
      prerequisites: ["anahtarlama-vlan", "ip-hizmetleri"],
      subtasks: [
        "Standart ve genişletilmiş ACL yaz, doğru yere uygula",
        "Port güvenliği ile MAC sınırla",
        "DHCP snooping ve DAI'yi aç",
        "Site-to-site ve uzaktan erişim VPN farkını öğren",
      ],
      resources: [
        { title: "Cisco Networking Academy", url: "https://www.netacad.com", type: "kurs" },
      ],
      questions: [
        {
          question: "DHCP snooping neye karşı koruma sağlar?",
          options: ["Kablo kopmasına", "Sahte (rogue) DHCP sunucularına", "Döngülere", "Yavaş DNS'e"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "kablosuz",
      title: "Kablosuz ağ temelleri",
      description: "Wi-Fi standartları, kanallar, SSID, WPA2/WPA3, erişim noktası türleri ve istemci bağlantı sorunları.",
      level: "orta",
      estimatedHours: 6,
      prerequisites: ["anahtarlama-vlan"],
      subtasks: [
        "2.4, 5 ve 6 GHz bantlarını ve kanal çakışmasını öğren",
        "WPA2 ve WPA3 farkını not al",
        "Packet Tracer'da WLAN kurup istemci bağla",
      ],
      resources: [
        { title: "Jeremy's IT Lab", url: "https://www.youtube.com/channel/UC0Q7Hlz75NYhYAuq6O0fqHw", type: "video" },
      ],
      questions: [
        {
          question: "2.4 GHz bandında birbiriyle çakışmayan kanallar hangileridir?",
          options: ["1, 2, 3", "1, 6, 11", "36, 40, 44", "Hepsi çakışmaz"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "otomasyon-ve-yz",
      title: "Ağ işletimi, otomasyon ve yapay zekâ",
      description:
        "Denetleyici tabanlı ağlar, yapılandırma yönetimi araçları, paket yakalama analizi ve (v2.0 ile gelen) ağ işlerinde YZ ve ajan kullanımı.",
      level: "ileri",
      estimatedHours: 6,
      prerequisites: ["ip-hizmetleri"],
      subtasks: [
        "Wireshark ile bir DHCP ve DNS akışını yakala ve yorumla",
        "Ansible/Terraform gibi araçların ne işe yaradığını özetle",
        "Bir YZ asistanına show çıktısı verip sorun gidermeyi dene",
      ],
      resources: [
        { title: "Wireshark kullanıcı rehberi", url: "https://www.wireshark.org/docs/", type: "dokuman" },
      ],
      questions: [
        {
          question: "Wireshark ile bir DHCP sürecinde hangi mesaj sırası görülür?",
          options: ["Request, Offer, Discover, Ack", "Discover, Offer, Request, Ack", "Hello, Ack", "Syn, Syn-Ack, Ack"],
          correctIndex: 1,
        },
      ],
    },
    {
      slug: "sinav-hazirligi",
      title: "Tekrar ve sınav hazırlığı",
      description: "Deneme sınavları, zayıf konuların tekrarı, büyük bir lab ile her şeyi birleştirme.",
      level: "ileri",
      estimatedHours: 12,
      prerequisites: ["ospf", "guvenlik-temelleri", "ip-hizmetleri"],
      subtasks: [
        "Tüm konuları içeren büyük bir Packet Tracer lab'ı kur",
        "İki tam deneme sınavı çöz",
        "Yanlış yapılan konuları tekrar et",
      ],
      resources: [
        { title: "Cisco Learning Network", url: "https://learningnetwork.cisco.com", type: "dokuman" },
      ],
      questions: [
        {
          question: "Bir PC ağ geçidine ping atabiliyor ama internete çıkamıyor. İlk nereye bakarsın?",
          options: ["PC'nin kablosuna", "Router'daki varsayılan rota ve NAT yapılandırmasına", "Switch'in VLAN'ına", "PC'nin ekran kartına"],
          correctIndex: 1,
        },
      ],
    },
  ],
};

export default content;
