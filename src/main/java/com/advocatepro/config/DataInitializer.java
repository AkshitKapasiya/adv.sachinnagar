package com.advocatepro.config;

import com.advocatepro.entity.*;
import com.advocatepro.repository.*;
import com.advocatepro.service.SettingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Seeds the first super admin, default website settings and (optionally) clearly-labelled SAMPLE content.
 * Sample advocate profiles do not describe real people; replace them in Admin > Advocates.
 */
@Component
public class DataInitializer implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository users;
    private final AdvocateRepository advocates;
    private final BlogPostRepository blog;
    private final LegalCaseRepository cases;
    private final HearingRepository hearings;
    private final PaymentRepository payments;
    private final NotificationRepository notifications;
    private final SettingService settings;
    private final PasswordEncoder encoder;

    @Value("${app.admin.email}") private String adminEmail;
    @Value("${app.admin.password}") private String adminPassword;
    @Value("${app.admin.name}") private String adminName;
    @Value("${app.seed-demo-data}") private boolean seedDemo;
    @Value("${app.demo-client.email}") private String demoEmail;
    @Value("${app.demo-client.password}") private String demoPassword;

    public DataInitializer(UserRepository users, AdvocateRepository advocates, BlogPostRepository blog,
                           LegalCaseRepository cases, HearingRepository hearings, PaymentRepository payments,
                           NotificationRepository notifications, SettingService settings, PasswordEncoder encoder) {
        this.users = users;
        this.advocates = advocates;
        this.blog = blog;
        this.cases = cases;
        this.hearings = hearings;
        this.payments = payments;
        this.notifications = notifications;
        this.settings = settings;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        settings.seedDefaults();
        if (users.countByRole(Role.SUPER_ADMIN) == 0) {
            User admin = user(adminName, adminEmail, adminPassword, Role.SUPER_ADMIN, null);
            log.info("Created initial SUPER_ADMIN account: {}", admin.getEmail());
            if ("Admin@12345".equals(adminPassword)) {
                log.warn("The super admin is using the default development password. Set ADMIN_PASSWORD before deploying.");
            }
        }
        // Always: the real advocate profile and the informational blog articles (also in production).
        boolean noAdvocates = advocates.count() == 0;
        if (noAdvocates) seedPrimaryAdvocate();
        if (blog.count() == 0) seedBlog();
        // Demo only (SEED_DEMO_DATA=true): sample team profiles and a demo client with a demo case.
        if (!seedDemo) return;
        if (noAdvocates) seedSampleAdvocates();
        if (!users.existsByEmailIgnoreCase(demoEmail)) seedDemoClient();
    }

    private User user(String name, String email, String password, Role role, String phone) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email.trim().toLowerCase());
        u.setPasswordHash(encoder.encode(password));
        u.setRole(role);
        u.setPhone(phone);
        return users.save(u);
    }

    private void seedPrimaryAdvocate() {
        Advocate sachin = advocate(1, "Adv. Sachin Nagar", "अधि. सचिन नागर", "Advocate & Legal Consultant", "अधिवक्ता एवं विधिक सलाहकार",
                "Litigation & Legal Consultation", "मुकदमेबाज़ी एवं विधिक परामर्श", "/assets/img/sachin-nagar.svg", true);
        // Real profile: only the details the advocate supplied. Enrolment no., experience and photo are added from Admin › Advocates.
        sachin.setBioEn("Adv. Sachin Nagar provides legal consultation and court representation to individuals and businesses. "
                + "To discuss your matter, call or WhatsApp +91 82799 67385 or email nagarsachin1111@gmail.com.");
        sachin.setBioHi("अधि. सचिन नागर व्यक्तियों और व्यवसायों को विधिक परामर्श तथा न्यायालय में प्रतिनिधित्व प्रदान करते हैं। "
                + "अपने मामले पर चर्चा के लिए +91 82799 67385 पर कॉल या व्हाट्सऐप करें, या nagarsachin1111@gmail.com पर ईमेल करें।");
        sachin.setEmail("nagarsachin1111@gmail.com");
        sachin.setPhone("+91 82799 67385");
        advocates.save(sachin);
    }

    private void seedSampleAdvocates() {
        advocate(2, "Adv. Kavya Sharma", "अधि. काव्या शर्मा", "Senior Associate (Sample Profile)", "वरिष्ठ सहयोगी (नमूना प्रोफ़ाइल)",
                "Family Law · Divorce Matters", "पारिवारिक कानून · तलाक के मामले", "/assets/img/advocate-3.jpg", true);
        advocate(3, "Adv. Rohan Verma", "अधि. रोहन वर्मा", "Associate Advocate (Sample Profile)", "सहयोगी अधिवक्ता (नमूना प्रोफ़ाइल)",
                "Corporate Law · Contracts", "कॉर्पोरेट कानून · अनुबंध", "/assets/img/advocate-2.jpg", true);
        advocate(4, "Adv. Neha Iyer", "अधि. नेहा अय्यर", "Associate Advocate (Sample Profile)", "सहयोगी अधिवक्ता (नमूना प्रोफ़ाइल)",
                "Property Disputes · Real Estate", "संपत्ति विवाद · रियल एस्टेट", "/assets/img/advocate-4.jpg", true);
    }

    private Advocate advocate(int order, String nameEn, String nameHi, String desEn, String desHi, String specEn, String specHi,
                          String photo, boolean featured) {
        Advocate a = new Advocate();
        a.setNameEn(nameEn);
        a.setNameHi(nameHi);
        a.setDesignationEn(desEn);
        a.setDesignationHi(desHi);
        a.setSpecializationEn(specEn);
        a.setSpecializationHi(specHi);
        a.setBioEn("This is a sample profile used to demonstrate the website layout. It does not describe a real advocate. "
                + "Replace the name, photograph, enrolment details, experience and biography with verified information "
                + "from Admin › Advocates before publishing the website.");
        a.setBioHi("यह वेबसाइट का लेआउट दिखाने के लिए एक नमूना प्रोफ़ाइल है। यह किसी वास्तविक अधिवक्ता का विवरण नहीं है। "
                + "वेबसाइट प्रकाशित करने से पहले एडमिन › अधिवक्ता में जाकर नाम, फ़ोटो, नामांकन विवरण, अनुभव और परिचय को सत्यापित जानकारी से बदलें।");
        a.setPhotoUrl(photo);
        a.setFeatured(featured);
        a.setDisplayOrder(order);
        return advocates.save(a);
    }

    private void seedBlog() {
        post("how-to-file-an-fir-in-india", "Criminal Law", "/assets/img/gavel.jpg", LocalDate.now().minusDays(3),
                "How to File an FIR in India: A Step-by-Step Guide",
                "एफआईआर कैसे दर्ज करें: चरण-दर-चरण मार्गदर्शिका",
                "Understand your right to register a First Information Report, what to include, and what to do if the police refuse.",
                "प्रथम सूचना रिपोर्ट दर्ज कराने का आपका अधिकार, उसमें क्या लिखें, और पुलिस मना करे तो क्या करें — जानिए।",
                """
                <p>A First Information Report (FIR) is the written record the police prepare when they receive information about a cognizable offence. Since 1 July 2024, registration of an FIR is governed by Section 173 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS), which replaced Section 154 of the CrPC.</p>
                <h3>Steps to register an FIR</h3>
                <ul>
                <li>Visit the police station with jurisdiction over the place of the incident. Under the "Zero FIR" principle you may also report at any police station, which must register it and transfer it.</li>
                <li>Give the facts clearly: date, time, place, what happened, the people involved and any witnesses.</li>
                <li>Information may be given orally or in writing, and the BNSS also recognises electronic communication (e-FIR), which must be signed within three days.</li>
                <li>Read the FIR before signing it, and collect your free copy.</li>
                </ul>
                <h3>If the police refuse</h3>
                <p>You may send the substance of the information to the Superintendent of Police, and you may also approach the jurisdictional Magistrate. An advocate can help you draft the complaint and choose the right remedy.</p>
                <p><em>This article is general information, not legal advice. Please consult an advocate about your specific situation.</em></p>
                """,
                """
                <p>प्रथम सूचना रिपोर्ट (एफआईआर) वह लिखित रिकॉर्ड है जो पुलिस किसी संज्ञेय अपराध की सूचना मिलने पर तैयार करती है। 1 जुलाई 2024 से एफआईआर का पंजीकरण भारतीय नागरिक सुरक्षा संहिता, 2023 (बीएनएसएस) की धारा 173 के तहत होता है, जिसने सीआरपीसी की धारा 154 का स्थान लिया है।</p>
                <h3>एफआईआर दर्ज कराने के चरण</h3>
                <ul>
                <li>घटना स्थल के क्षेत्राधिकार वाले थाने जाएँ। "ज़ीरो एफआईआर" के सिद्धांत के अनुसार आप किसी भी थाने में सूचना दे सकते हैं, जिसे उसे दर्ज करके स्थानांतरित करना होगा।</li>
                <li>तथ्य स्पष्ट बताएँ: तारीख, समय, स्थान, क्या हुआ, कौन शामिल था और गवाह कौन हैं।</li>
                <li>सूचना मौखिक या लिखित दी जा सकती है, और बीएनएसएस इलेक्ट्रॉनिक माध्यम (ई-एफआईआर) को भी मान्यता देती है, जिस पर तीन दिनों के भीतर हस्ताक्षर करने होते हैं।</li>
                <li>हस्ताक्षर करने से पहले एफआईआर पढ़ें और उसकी निःशुल्क प्रति लें।</li>
                </ul>
                <h3>यदि पुलिस मना करे</h3>
                <p>आप सूचना का सार पुलिस अधीक्षक को भेज सकते हैं, और क्षेत्राधिकार वाले मजिस्ट्रेट से भी संपर्क कर सकते हैं। अधिवक्ता शिकायत तैयार करने और सही उपाय चुनने में मदद कर सकते हैं।</p>
                <p><em>यह लेख सामान्य जानकारी है, कानूनी सलाह नहीं। अपनी विशेष स्थिति के लिए कृपया अधिवक्ता से परामर्श करें।</em></p>
                """);

        post("divorce-by-mutual-consent-explained", "Family Law", "/assets/img/consult-3.jpg", LocalDate.now().minusDays(10),
                "Divorce by Mutual Consent: Process and Timeline",
                "आपसी सहमति से तलाक: प्रक्रिया और समय-सीमा",
                "An overview of mutual-consent divorce under Section 13B of the Hindu Marriage Act, 1955.",
                "हिंदू विवाह अधिनियम, 1955 की धारा 13बी के तहत आपसी सहमति से तलाक का संक्षिप्त परिचय।",
                """
                <p>When both spouses agree that the marriage cannot continue, Section 13B of the Hindu Marriage Act, 1955 allows them to seek divorce by mutual consent. (Other personal laws and the Special Marriage Act, 1954 have their own provisions.)</p>
                <h3>Basic requirements</h3>
                <ul>
                <li>The spouses have been living separately for at least one year.</li>
                <li>They have not been able to live together.</li>
                <li>They have mutually agreed that the marriage should be dissolved, including terms on alimony, child custody and property.</li>
                </ul>
                <h3>The process</h3>
                <ul>
                <li><strong>First motion:</strong> a joint petition is filed before the Family Court and statements are recorded.</li>
                <li><strong>Waiting period:</strong> the law provides a period of six months before the second motion. The Supreme Court has held that this period can be waived in suitable cases.</li>
                <li><strong>Second motion:</strong> both parties confirm their consent and the court may pass a decree of divorce.</li>
                </ul>
                <p><em>This article is general information, not legal advice. Please consult an advocate about your specific situation.</em></p>
                """,
                """
                <p>जब पति-पत्नी दोनों सहमत हों कि विवाह आगे नहीं चल सकता, तब हिंदू विवाह अधिनियम, 1955 की धारा 13बी उन्हें आपसी सहमति से तलाक माँगने की अनुमति देती है। (अन्य व्यक्तिगत कानूनों और विशेष विवाह अधिनियम, 1954 में अलग प्रावधान हैं।)</p>
                <h3>मूल आवश्यकताएँ</h3>
                <ul>
                <li>पति-पत्नी कम से कम एक वर्ष से अलग रह रहे हों।</li>
                <li>वे साथ रहने में असमर्थ रहे हों।</li>
                <li>वे आपसी रूप से सहमत हों कि विवाह भंग होना चाहिए, जिसमें भरण-पोषण, बच्चों की अभिरक्षा और संपत्ति की शर्तें शामिल हैं।</li>
                </ul>
                <h3>प्रक्रिया</h3>
                <ul>
                <li><strong>पहला प्रस्ताव:</strong> पारिवारिक न्यायालय में संयुक्त याचिका दायर की जाती है और बयान दर्ज होते हैं।</li>
                <li><strong>प्रतीक्षा अवधि:</strong> कानून दूसरे प्रस्ताव से पहले छह महीने की अवधि देता है। सर्वोच्च न्यायालय ने कहा है कि उपयुक्त मामलों में यह अवधि माफ़ की जा सकती है।</li>
                <li><strong>दूसरा प्रस्ताव:</strong> दोनों पक्ष अपनी सहमति की पुष्टि करते हैं और न्यायालय तलाक की डिक्री पारित कर सकता है।</li>
                </ul>
                <p><em>यह लेख सामान्य जानकारी है, कानूनी सलाह नहीं। अपनी विशेष स्थिति के लिए कृपया अधिवक्ता से परामर्श करें।</em></p>
                """);

        post("property-purchase-due-diligence-checklist", "Property Law", "/assets/img/books-1.jpg", LocalDate.now().minusDays(18),
                "Buying Property? A Legal Due-Diligence Checklist",
                "संपत्ति ख़रीद रहे हैं? कानूनी जाँच-सूची",
                "Key documents to verify before you pay an advance or sign a sale agreement.",
                "अग्रिम राशि देने या बिक्री अनुबंध पर हस्ताक्षर करने से पहले जाँचने योग्य मुख्य दस्तावेज़।",
                """
                <p>Most property disputes can be avoided with careful verification before purchase. Before paying an advance, review the following with your advocate:</p>
                <ul>
                <li><strong>Title documents:</strong> the chain of sale deeds and other title documents, commonly for the previous 30 years.</li>
                <li><strong>Encumbrance certificate:</strong> to check for registered mortgages or charges on the property.</li>
                <li><strong>Revenue and mutation records:</strong> to confirm the seller's name in the local land records.</li>
                <li><strong>Approvals:</strong> sanctioned building plan, completion or occupancy certificate, and land-use conversion where applicable.</li>
                <li><strong>RERA registration:</strong> for projects that must be registered with the State RERA authority.</li>
                <li><strong>Tax and dues:</strong> up-to-date property tax, electricity and society dues.</li>
                <li><strong>Pending litigation:</strong> search for cases involving the property or the seller.</li>
                </ul>
                <p><em>This article is general information, not legal advice. Please consult an advocate about your specific situation.</em></p>
                """,
                """
                <p>अधिकांश संपत्ति विवाद ख़रीद से पहले सावधानीपूर्वक जाँच करके टाले जा सकते हैं। अग्रिम राशि देने से पहले अपने अधिवक्ता के साथ निम्नलिखित की समीक्षा करें:</p>
                <ul>
                <li><strong>स्वामित्व दस्तावेज़:</strong> बिक्री विलेखों और अन्य स्वामित्व दस्तावेज़ों की शृंखला, सामान्यतः पिछले 30 वर्षों की।</li>
                <li><strong>भार-मुक्ति प्रमाणपत्र:</strong> संपत्ति पर पंजीकृत बंधक या भार की जाँच के लिए।</li>
                <li><strong>राजस्व एवं दाख़िल-ख़ारिज रिकॉर्ड:</strong> स्थानीय भू-अभिलेखों में विक्रेता का नाम सुनिश्चित करने के लिए।</li>
                <li><strong>स्वीकृतियाँ:</strong> स्वीकृत भवन नक़्शा, पूर्णता या अधिभोग प्रमाणपत्र, और जहाँ लागू हो, भूमि-उपयोग परिवर्तन।</li>
                <li><strong>रेरा पंजीकरण:</strong> उन परियोजनाओं के लिए जिन्हें राज्य रेरा प्राधिकरण में पंजीकृत होना आवश्यक है।</li>
                <li><strong>कर एवं बकाया:</strong> अद्यतन संपत्ति कर, बिजली और सोसाइटी बकाया।</li>
                <li><strong>लंबित मुकदमे:</strong> संपत्ति या विक्रेता से जुड़े मामलों की खोज।</li>
                </ul>
                <p><em>यह लेख सामान्य जानकारी है, कानूनी सलाह नहीं। अपनी विशेष स्थिति के लिए कृपया अधिवक्ता से परामर्श करें।</em></p>
                """);

        post("understanding-bail-and-anticipatory-bail", "Criminal Law", "/assets/img/courtroom-2.jpg", LocalDate.now().minusDays(25),
                "Understanding Bail and Anticipatory Bail",
                "ज़मानत और अग्रिम ज़मानत को समझें",
                "The difference between regular bail, anticipatory bail and default bail, in plain language.",
                "नियमित ज़मानत, अग्रिम ज़मानत और डिफ़ॉल्ट ज़मानत का अंतर, सरल भाषा में।",
                """
                <p>Bail allows an accused person to remain free while the case proceeds, subject to conditions set by the court. Under the Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS) there are three commonly discussed forms:</p>
                <ul>
                <li><strong>Regular bail:</strong> sought after arrest, from the Magistrate, Sessions Court or High Court depending on the offence.</li>
                <li><strong>Anticipatory bail:</strong> sought by a person who apprehends arrest for a non-bailable offence, under Section 482 BNSS (earlier Section 438 CrPC), from the Sessions Court or High Court.</li>
                <li><strong>Default bail:</strong> available when the investigation is not completed within the period prescribed by law.</li>
                </ul>
                <p>Courts generally consider the nature of the accusation, the likelihood of the accused fleeing or tampering with evidence, and the person's antecedents. Conditions such as surety, attendance and travel restrictions may be imposed.</p>
                <p><em>This article is general information, not legal advice. Please consult an advocate about your specific situation.</em></p>
                """,
                """
                <p>ज़मानत से आरोपी व्यक्ति मामले की कार्यवाही के दौरान न्यायालय द्वारा तय शर्तों के अधीन स्वतंत्र रह सकता है। भारतीय नागरिक सुरक्षा संहिता, 2023 (बीएनएसएस) के अंतर्गत सामान्यतः तीन रूपों की चर्चा होती है:</p>
                <ul>
                <li><strong>नियमित ज़मानत:</strong> गिरफ़्तारी के बाद, अपराध के अनुसार मजिस्ट्रेट, सत्र न्यायालय या उच्च न्यायालय से माँगी जाती है।</li>
                <li><strong>अग्रिम ज़मानत:</strong> ग़ैर-ज़मानती अपराध में गिरफ़्तारी की आशंका वाला व्यक्ति बीएनएसएस की धारा 482 (पहले सीआरपीसी की धारा 438) के तहत सत्र न्यायालय या उच्च न्यायालय से माँगता है।</li>
                <li><strong>डिफ़ॉल्ट ज़मानत:</strong> जब कानून द्वारा निर्धारित अवधि में जाँच पूरी न हो।</li>
                </ul>
                <p>न्यायालय सामान्यतः आरोप की प्रकृति, आरोपी के भागने या साक्ष्य से छेड़छाड़ की संभावना, और व्यक्ति के पूर्व आचरण पर विचार करते हैं। ज़मानतदार, उपस्थिति और यात्रा प्रतिबंध जैसी शर्तें लगाई जा सकती हैं।</p>
                <p><em>यह लेख सामान्य जानकारी है, कानूनी सलाह नहीं। अपनी विशेष स्थिति के लिए कृपया अधिवक्ता से परामर्श करें।</em></p>
                """);

        post("starting-a-private-limited-company", "Corporate Law", "/assets/img/consult-1.jpg", LocalDate.now().minusDays(34),
                "Starting a Private Limited Company: Legal Essentials",
                "प्राइवेट लिमिटेड कंपनी शुरू करना: कानूनी आवश्यकताएँ",
                "Incorporation basics under the Companies Act, 2013 and the agreements founders should not skip.",
                "कंपनी अधिनियम, 2013 के तहत निगमन की मूल बातें और वे अनुबंध जिन्हें संस्थापकों को नहीं छोड़ना चाहिए।",
                """
                <p>A private limited company is a popular structure for growing businesses because it offers limited liability and a separate legal identity. Incorporation is governed by the Companies Act, 2013 and is completed online through the Ministry of Corporate Affairs (MCA) portal.</p>
                <h3>Key steps</h3>
                <ul>
                <li>Obtain Digital Signature Certificates for the proposed directors.</li>
                <li>Reserve the company name and file the integrated incorporation form with the Memorandum and Articles of Association.</li>
                <li>A private company needs at least two directors and two members.</li>
                <li>After incorporation, complete registrations such as GST where applicable and open a bank account.</li>
                </ul>
                <h3>Agreements founders should not skip</h3>
                <ul>
                <li>A shareholders' or founders' agreement covering equity, vesting, roles and exit.</li>
                <li>Employment and confidentiality agreements, and assignment of intellectual property to the company.</li>
                </ul>
                <p><em>This article is general information, not legal advice. Please consult an advocate about your specific situation.</em></p>
                """,
                """
                <p>प्राइवेट लिमिटेड कंपनी बढ़ते व्यवसायों के लिए लोकप्रिय संरचना है क्योंकि इसमें सीमित दायित्व और अलग कानूनी पहचान मिलती है। निगमन कंपनी अधिनियम, 2013 के तहत होता है और कॉर्पोरेट कार्य मंत्रालय (एमसीए) के पोर्टल पर ऑनलाइन पूरा किया जाता है।</p>
                <h3>मुख्य चरण</h3>
                <ul>
                <li>प्रस्तावित निदेशकों के लिए डिजिटल हस्ताक्षर प्रमाणपत्र प्राप्त करें।</li>
                <li>कंपनी का नाम आरक्षित करें और संगम ज्ञापन व संगम अनुच्छेद के साथ एकीकृत निगमन फ़ॉर्म दाख़िल करें।</li>
                <li>प्राइवेट कंपनी में कम से कम दो निदेशक और दो सदस्य आवश्यक हैं।</li>
                <li>निगमन के बाद, जहाँ लागू हो, जीएसटी जैसे पंजीकरण करें और बैंक खाता खोलें।</li>
                </ul>
                <h3>संस्थापकों के लिए आवश्यक अनुबंध</h3>
                <ul>
                <li>इक्विटी, वेस्टिंग, भूमिकाओं और निकास को कवर करने वाला शेयरधारक या संस्थापक अनुबंध।</li>
                <li>रोज़गार एवं गोपनीयता अनुबंध, और बौद्धिक संपदा का कंपनी को हस्तांतरण।</li>
                </ul>
                <p><em>यह लेख सामान्य जानकारी है, कानूनी सलाह नहीं। अपनी विशेष स्थिति के लिए कृपया अधिवक्ता से परामर्श करें।</em></p>
                """);
    }

    private void post(String slug, String category, String image, LocalDate date, String titleEn, String titleHi,
                      String exEn, String exHi, String contentEn, String contentHi) {
        BlogPost b = new BlogPost();
        b.setSlug(slug);
        b.setCategory(category);
        b.setImageUrl(image);
        b.setPublishedDate(date);
        b.setTitleEn(titleEn);
        b.setTitleHi(titleHi);
        b.setExcerptEn(exEn);
        b.setExcerptHi(exHi);
        b.setContentEn(contentEn.strip());
        b.setContentHi(contentHi.strip());
        b.setAuthor("Advocate Pro Editorial Team");
        b.setPublished(true);
        blog.save(b);
    }

    /** A demo client with one sample case so the client portal can be tried immediately. */
    private void seedDemoClient() {
        User c = user("Demo Client", demoEmail, demoPassword, Role.CLIENT, "+91 90000 00000");
        c.setCity("New Delhi");
        List<Advocate> advs = advocates.findAllByOrderByDisplayOrderAscIdAsc();

        LegalCase lc = new LegalCase();
        lc.setCaseNumber("AP-DEMO-0001");
        lc.setTitle("Sample Property Title Dispute (demo record)");
        lc.setCaseType("Property Disputes");
        lc.setCourtName("Civil Court (sample)");
        lc.setOpposingParty("Sample Respondent");
        lc.setDescription("Demonstration case created by the seed data so the client portal has content. Safe to delete.");
        lc.setStatus(Enums.CaseStatus.HEARING_SCHEDULED);
        lc.setFilingDate(LocalDate.now().minusMonths(2));
        lc.setFeeAmount(new BigDecimal("25000.00"));
        lc.setClient(c);
        if (advs.size() > 3) lc.setAdvocate(advs.get(3));
        cases.save(lc);

        Hearing past = new Hearing();
        past.setLegalCase(lc);
        past.setHearingDate(LocalDate.now().minusDays(20));
        past.setHearingTime(LocalTime.of(11, 0));
        past.setCourtName(lc.getCourtName());
        past.setPurpose("First hearing - appearance");
        past.setStatus(Enums.HearingStatus.COMPLETED);
        past.setNextHearingDate(LocalDate.now().plusDays(12));
        hearings.save(past);

        Hearing next = new Hearing();
        next.setLegalCase(lc);
        next.setHearingDate(LocalDate.now().plusDays(12));
        next.setHearingTime(LocalTime.of(10, 30));
        next.setCourtName(lc.getCourtName());
        next.setCourtRoom("Court Room 4 (sample)");
        next.setPurpose("Filing of written statement");
        next.setStatus(Enums.HearingStatus.SCHEDULED);
        hearings.save(next);

        Payment p1 = new Payment();
        p1.setClient(c);
        p1.setLegalCase(lc);
        p1.setAmount(new BigDecimal("10000.00"));
        p1.setDescription("Retainer (demo record)");
        p1.setMethod("UPI");
        p1.setInvoiceNo("INV-DEMO-001");
        p1.setStatus(Enums.PaymentStatus.PAID);
        p1.setPaidDate(LocalDate.now().minusMonths(1));
        payments.save(p1);

        Payment p2 = new Payment();
        p2.setClient(c);
        p2.setLegalCase(lc);
        p2.setAmount(new BigDecimal("15000.00"));
        p2.setDescription("Balance professional fee (demo record)");
        p2.setInvoiceNo("INV-DEMO-002");
        p2.setStatus(Enums.PaymentStatus.PENDING);
        p2.setDueDate(LocalDate.now().plusDays(15));
        payments.save(p2);

        Notification n = new Notification();
        n.setUser(c);
        n.setTitle("Hearing scheduled: AP-DEMO-0001");
        n.setMessage("Your next hearing is on " + next.getHearingDate() + " at 10:30.");
        n.setType("HEARING");
        n.setLink("hearings");
        notifications.save(n);
        log.info("Created demo client account: {}", c.getEmail());
    }
}
