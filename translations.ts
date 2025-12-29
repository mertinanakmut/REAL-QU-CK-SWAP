
export type Language = 'EN' | 'TR';

export const CATEGORY_DATA = {
  Fashion: {
    subCategories: {
      Mens: ["Nike", "Adidas", "Zara", "Gucci", "Levi's", "Other"],
      Womens: ["Zara", "Mango", "H&M", "Prada", "Chanel", "Other"],
      Accessories: ["Ray-Ban", "Casio", "Rolex", "Pandora", "Other"]
    }
  },
  Electronics: {
    subCategories: {
      Phones: ["Apple", "Samsung", "Xiaomi", "Huawei", "Google", "Other"],
      Laptops: ["Apple", "Dell", "HP", "Lenovo", "Asus", "Other"],
      Audio: ["Sony", "Bose", "JBL", "Sennheiser", "Other"]
    }
  },
  Home: {
    subCategories: {
      Furniture: ["IKEA", "Vivense", "Enza Home", "Other"],
      Kitchen: ["Philips", "Tefal", "Arçelik", "Other"],
      Decoration: ["H&M Home", "Zara Home", "Other"]
    }
  },
  Sports: {
    subCategories: {
      Fitness: ["Decathlon", "Bowflex", "Other"],
      Cycling: ["Giant", "Trek", "Specialized", "Other"]
    }
  }
};

export const translations = {
  EN: {
    nav: { marketplace: "Marketplace", dashboard: "Dashboard", sell: "Sell Item", admin: "Admin Access", login: "Login", register: "Register", logout: "Logout", notifications: "Notifications", messages: "Messages" },
    notifications: {
      title: "Notifications",
      empty: "No new notifications.",
      markAllRead: "Mark all as read",
      sale: "{name} bought your item: {title}",
      message: "New message from {name}",
      favorite: "{name} favorited your item: {title}",
      system: "System Update",
      viewAll: "View All"
    },
    admin: { 
      title: "Admin Hub", 
      subtitle: "Platform Management Center", 
      userManagement: "Users", 
      approve: "Approve", 
      reject: "Reject", 
      remove: "Remove", 
      stats: "Stats", 
      pending: "Pending", 
      active: "Active", 
      queue: "Review Queue", 
      empty: "Empty.", 
      analyzing: "Analyzing...", 
      aiPrice: "AI Value",
      notifTab: "Notifications Center",
      sendNotifTitle: "Broadcast Announcement",
      targetUser: "Recipient",
      allUsers: "All Active Users",
      messageLabel: "Announcement Content",
      placeholder: "Enter your system message here...",
      sendBtn: "Send Broadcast",
      sending: "Sending...",
      success: "Message broadcasted successfully!"
    },
    profile: {
      userNotFound: "User not found",
      back: "Back to Marketplace",
      reputation: "Reputation",
      sales: "Sales",
      joined: "Joined",
      location: "Location",
      closet: "Storefront",
      emptyCloset: "No active listings from this user.",
      reviews: "Reviews",
      noReviews: "No reviews yet.",
      verified: "Verified Transaction",
      savedTreasures: "Saved Items",
      noSaved: "No saved items yet.",
      editProfile: "Edit Profile",
      saveChanges: "Save Changes",
      cancel: "Cancel",
      birthDate: "Birth Date",
      bio: "Biography",
      fullName: "Full Name",
      changePhoto: "Change Photo",
      logoutConfirm: "Are you sure you want to log out?",
      logoutBtn: "Log Out"
    },
    auth: { loginTitle: "Welcome Back", registerTitle: "Join the Marketplace", email: "Email Address", password: "Password", fullName: "Full Name", loginBtn: "Sign In", registerBtn: "Create Account" },
    marketplace: { 
      title: "Universal Finds", 
      subtitle: "Discover everything from tech to textiles from verified neighbors.", 
      noItems: "No items found in this category yet.", 
      outOfStock: "Sold", 
      categories: { All: "All", Fashion: "Fashion", Electronics: "Electronics", Home: "Home & Garden", Collectibles: "Collectibles", Sports: "Sports & Hobby", Kids: "Kids & Baby", Automotive: "Auto Parts" },
      subCatNames: {
        Phones: "Phones",
        Laptops: "Laptops",
        Mens: "Men's Clothing",
        Womens: "Women's Clothing",
        Accessories: "Accessories",
        Audio: "Audio",
        Furniture: "Furniture",
        Kitchen: "Kitchen",
        Decoration: "Decoration",
        Fitness: "Fitness",
        Cycling: "Cycling"
      }
    },
    landing: {
      cta: {
        title: "Ready to clear your closet?",
        subtitle: "Join thousands of sellers making money today.",
        btn: "Start Selling"
      }
    },
    listingDetails: {
      back: "Back",
      buyNow: "Buy Now"
    },
    listingForm: { title: "List an Item", subtitle: "Sell directly to users or get an instant cash offer.", condition: "Condition", conditions: { new: "New", like_new: "Like New", used: "Used", worn: "Worn" }, submit: "Submit Listing", sellNormal: "Standard Sale", emergencyCash: "Instant Cash-Out", photos: "Photos", addPhoto: "Add Photo", whatSelling: "What are you selling?", category: "Category", price: "Price", description: "Description", writing: "Writing...", aiGenerate: "Generate with AI" },
    boost: { 
      featured: "Featured",
      title: "Promote Your Listing",
      subtitle: "Get up to 10x more views by boosting your item to the top of the feed.",
      feeLabel: "Promotion Fee",
      usdApprox: "Approx. ${amount} USD",
      duration: "Duration",
      days: "{count} Days",
      features: "Included Features",
      luxuryMarkup: "Luxury Item Premium (+15%)",
      emergencyDiscount: "Instant Cash Discount (-20%)",
      rateNote: "Exchange rate: 1 USD = {rate} TRY",
      cta: "Confirm & Pay"
    },
    chat: { title: "Chat", placeholder: "Type a message...", send: "Send", noMessages: "Start a conversation!", online: "Online", aboutItem: "Inquiry about: {title}", inbox: "Inbox", selectChat: "Select a conversation to start messaging" },
  },
  TR: {
    nav: { marketplace: "Pazaryeri", dashboard: "Panelim", sell: "Ürün Sat", admin: "Yönetici", login: "Giriş Yap", register: "Kayıt Ol", logout: "Çıkış Yap", notifications: "Bildirimler", messages: "Mesajlar" },
    notifications: {
      title: "Bildirimler",
      empty: "Yeni bildirim yok.",
      markAllRead: "Tümünü okundu işaretle",
      sale: "{name} bir ürününü satın aldı: {title}",
      message: "{name} kişisinden yeni mesaj",
      favorite: "{name} bir ürününü favorilere ekledi: {title}",
      system: "Sistem Duyurusu",
      viewAll: "Hepsini Gör"
    },
    admin: { 
      title: "Yönetici Paneli", 
      subtitle: "Platform Yönetim Merkezi", 
      userManagement: "Kullanıcılar", 
      approve: "Onayla", 
      reject: "Reddet", 
      remove: "Kaldır", 
      stats: "İstatistikler", 
      pending: "Bekleyen", 
      active: "Aktif", 
      queue: "İnceleme Kuyruğu", 
      empty: "Kuyruk boş.", 
      analyzing: "Analiz ediliyor...", 
      aiPrice: "YZ Değeri",
      notifTab: "Bildirim Merkezi",
      sendNotifTitle: "Genel Duyuru Gönder",
      targetUser: "Alıcı Seçimi",
      allUsers: "Tüm Aktif Kullanıcılar",
      messageLabel: "Duyuru İçeriği",
      placeholder: "Sistem mesajınızı buraya yazın...",
      sendBtn: "Duyuruyu Yayınla",
      sending: "Gönderiliyor...",
      success: "Bildirim başarıyla gönderildi!"
    },
    profile: {
      userNotFound: "Kullanıcı bulunamadı",
      back: "Pazaryerine Dön",
      reputation: "İtibar",
      sales: "Satış",
      joined: "Katılım",
      location: "Konum",
      closet: "Storefront",
      emptyCloset: "Bu kullanıcının henüz aktif ilanı yok.",
      reviews: "Değerlendirmeler",
      noReviews: "Henüz değerlendirme yok.",
      verified: "Onaylı İşlem",
      savedTreasures: "Kaydedilen Ürünler",
      noSaved: "Henüz kaydedilen bir ürün yok.",
      editProfile: "Profili Düzenle",
      saveChanges: "Değişiklikleri Kaydet",
      cancel: "İptal",
      birthDate: "Doğum Tarihi",
      bio: "Biyografi",
      fullName: "Ad Soyad",
      changePhoto: "Fotoğrafı Değiştir",
      logoutConfirm: "Çıkış yapmak istediğinize emin misiniz?",
      logoutBtn: "Çıkış Yap"
    },
    auth: { loginTitle: "Tekrar Hoş Geldiniz", registerTitle: "Pazaryerine Katılın", email: "E-posta Adresi", password: "Şifre", fullName: "Ad Soyad", loginBtn: "Giriş Yap", registerBtn: "Hesap Oluştur" },
    marketplace: { 
      title: "Her Şey Burada", 
      subtitle: "Teknolojiden tekstile kadar her şeyi doğrulanmış komşularınızdan keşfedin.", 
      noItems: "Bu kategoride henüz ürün bulunamadı.", 
      outOfStock: "Satıldı", 
      categories: { All: "Hepsi", Fashion: "Moda", Electronics: "Elektronik", Home: "Ev & Bahçe", Collectibles: "Koleksiyon", Sports: "Spor & Hobi", Kids: "Bebek & Çocuk", Automotive: "Oto Parça" },
      subCatNames: {
        Phones: "Telefonlar",
        Laptops: "Dizüstü Bilgisayarlar",
        Mens: "Erkek Giyim",
        Womens: "Kadın Giyim",
        Accessories: "Aksesuar",
        Audio: "Ses Sistemleri",
        Furniture: "Mobilya",
        Kitchen: "Mutfak",
        Decoration: "Dekorasyon",
        Fitness: "Fitness",
        Cycling: "Bisiklet"
      }
    },
    landing: {
      cta: {
        title: "Dolabını boşaltmaya hazır mısın?",
        subtitle: "Bugün para kazanan binlerce satıcıya katıl.",
        btn: "Satışa Başla"
      }
    },
    listingDetails: {
      back: "Geri",
      buyNow: "Hemen Satın Al"
    },
    listingForm: { title: "Ürün Listele", subtitle: "Kullanıcılara doğrudan satın veya anında nakit teklifi alın.", condition: "Durum", conditions: { new: "Yeni", like_new: "Yeni Gibi", used: "İkinci El", worn: "Yıpranmış" }, submit: "İlanı Yayınla", sellNormal: "Standart Satış", emergencyCash: "Anında Nakit", photos: "Fotoğraflar", addPhoto: "Fotoğraf Ekle", whatSelling: "Ne satıyorsunuz?", category: "Kategori", price: "Fiyat", description: "Açıklama", writing: "Yazılıyor...", aiGenerate: "YZ ile Açıklama Oluştur" },
    boost: { 
      featured: "Öne Çıkan",
      title: "İlanını Öne Çıkar",
      subtitle: "Ürününü akışın en üstüne taşıyarak 10 kata kadar daha fazla görüntülenme al.",
      feeLabel: "Tanıtım Ücreti",
      usdApprox: "Yaklaşık ${amount} USD",
      duration: "Süre",
      days: "{count} Gün",
      features: "Dahil Olan Özellikler",
      luxuryMarkup: "Lüks Ürün Primi (+15%)",
      emergencyDiscount: "Anında Nakit İndirimi (-20%)",
      rateNote: "Döviz kuru: 1 USD = {rate} TRY",
      cta: "Onayla ve Öde"
    },
    chat: { title: "Sohbet", placeholder: "Mesajınızı yazın...", send: "Gönder", noMessages: "Bir konuşma başlatın!", online: "Çevrimiçi", aboutItem: "Şu ürün hakkında: {title}", inbox: "Gelen Kutusu", selectChat: "Mesajlaşmaya başlamak için bir konuşma seçin" }
  }
};
