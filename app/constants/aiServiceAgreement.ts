export const AI_SERVICE_AGREEMENT_TITLE = "Generative AI Service Agreement";

type AgreementParagraph = {
  text: string;
  strong?: boolean;
};

type AgreementSection = {
  title: string;
  paragraphs: AgreementParagraph[];
};

export const AI_SERVICE_AGREEMENT_SECTIONS: AgreementSection[] = [
  {
    title: "Special Notice",
    paragraphs: [
      {
        text:
          "This Generative AI Service Agreement is a legally binding electronic agreement between Shenzhen Matatalab Technology Co., Ltd. and its affiliates (hereinafter referred to as 'we' or 'Matatalab') and you regarding your use of the generative AI services provided by us (hereinafter referred to as 'the Service'). Before using our products and/or services, please read and fully understand this Agreement. We especially draw your attention to the clauses that are (or may be) significantly related to your rights and interests, which are distinguished by bold font. Please review them carefully.",
        strong: true,
      },
      {
        text:
          "You confirm and agree that this Agreement, together with the Privacy Policy, User Agreement, or any other policies regarding generative AI services that have been or may be published, constitute an inseparable whole with equal legal effect, collectively forming the overall agreement for users to use the Service (hereinafter collectively referred to as 'this Agreement'). When you use the generative AI services we provide under this Agreement, it means that you have carefully read, fully understood, and completely accepted all terms of this Agreement, and this Agreement is established and becomes legally effective between you and us.",
        strong: true,
      },
    ],
  },
  {
    title: "Service Content",
    paragraphs: [
      {
        text:
          "Generative AI Service: refers to the service we provide to users using generative AI technology to generate content such as text, images, audio, and video. This Service may be provided to you in different forms, such as AI dialogue, text-to-image generation, image-to-image generation, etc.",
      },
      {
        text:
          "Due to the technical characteristics of AI-generated content, despite our reasonable efforts, we cannot fully guarantee the legality, authenticity, accuracy, and completeness of the output you obtain through this Service. You should make your own judgment on the output of this Service and bear all risks arising from the use of the content. We remind you that, unless otherwise expressly provided by law, we cannot and will not be liable for any loss or damage caused by the aforementioned risks. You also confirm that we have provided you with prominent identification through corresponding text or symbols on the product page (including test products).",
        strong: true,
      },
    ],
  },
  {
    title: "Applicable Users, Scenarios, and Uses",
    paragraphs: [
      {
        text:
          "This Service is only for use in AI classroom teaching. Minors should use it under the authorization and supervision of teachers. If you are under 18 years old, or have other circumstances where you do not have the civil capacity corresponding to user behavior, please read this Agreement under the accompaniment and guidance of your guardian, and use our generative AI service only after ensuring that your guardian agrees to the content of this Agreement.",
        strong: true,
      },
      {
        text:
          "The output under this Service does not represent professional opinions and cannot replace professionals in fields such as law, medicine, and finance in answering your corresponding questions. The relevant viewpoints are only results presented for your reference based on the limited data reached by the algorithm, and do not represent our position. Due to machine learning characteristics, the same input may produce different output results, please pay attention to identification. Any judgment you make based on the output content or subsequent related operational behaviors based on it, as well as the consequences and responsibilities brought about by it, shall be borne by yourself. Please understand and use this Service scientifically, rationally, and in accordance with the law.",
        strong: true,
      },
    ],
  },
  {
    title: "Service Usage Guidelines",
    paragraphs: [
      {
        text:
          "You should comply with the relevant laws and regulations of the People's Republic of China or other applicable laws and regulations (if any), and shall not use this Service for any illegal purpose, nor use this Service in any illegal manner. During the use process, please strictly fulfill information security responsibilities, ensure that the content you input conforms to the core socialist values, and shall not contain information that subverts state power, overthrows the socialist system, incites national separatism, undermines national unity, promotes terrorism, extremism, promotes ethnic hatred, ethnic discrimination, violence, pornography, false content, etc., nor shall it contain content that disrupts economic and social order or infringes on the legitimate rights and interests of others.",
      },
      {
        text:
          "If we find that you are using this Service to engage in the above behaviors, we have the right to take corresponding disposal measures against you according to the situation, including but not limited to advance warning, restricting your service usage rights, deleting illegal content, banning or deregistering, and recovering your account. We will also legally preserve relevant records of the aforementioned matters and report to relevant competent authorities in accordance with the law.",
        strong: true,
      },
      {
        text:
          "You agree and accept that, although we will not illegally or without authorization access, use, change, or disclose your user file data in this Service, we have the right to actively or upon report review and supervise the file data you input, upload, create, copy, publish, disseminate, and store through this Service in accordance with laws and regulations and the requirements of relevant regulatory authorities.",
        strong: true,
      },
      {
        text:
          "You acknowledge and agree that we will identify the content you generate using this Service in accordance with legal requirements. You should use the generated content based on this Service in accordance with relevant laws and regulations, and shall not use technical means to delete, tamper with, or conceal relevant identification without authorization. If users or any other third parties delete, tamper with, or conceal the generated content identification produced by this Service without authorization, causing any confusion or misidentification by others, we shall not bear any responsibility for this.",
      },
    ],
  },
  {
    title: "Personal Information Protection",
    paragraphs: [
      {
        text:
          "We respect and protect the personal privacy rights and personal information rights and interests of all users of this Service, and will handle the personal information involved in your use of this Service in accordance with the law, including but not limited to the information you input, usage records, AI output content, etc., and take sufficient data security measures to protect your personal information. We attach great importance to and do our best to protect your relevant rights to your personal information. During the use of this Service, you have the right to exercise rights such as viewing, copying, correcting, supplementing, and deleting your personal information. If you need to exercise the above rights, you can contact us through the contact information disclosed in the Privacy Policy.",
      },
      {
        text:
          "You confirm that the content you input when using this Service does not contain the personal information of others, or although it contains the personal information of others, you have obtained the consent of others in accordance with the law or have other legal basis. The scope of authorization should include that you transmit their personal information to us and we process it for the purpose of providing you with this Service. If you input the personal information of others into this Service, it is deemed that you have obtained the consent of others or have other legal basis.",
        strong: true,
      },
    ],
  },
  {
    title: "Intellectual Property",
    paragraphs: [
      {
        text:
          "You promise that when using this Service, you should ensure that you have sufficient, complete, and flawless intellectual property rights to any data you input, upload, create, copy, publish, disseminate, and store, or have obtained clear authorization from the rights holder to input, upload, create, copy, publish, disseminate, and store such data, and have not infringed upon the legitimate rights and interests of any third party. You only retain the right to use the content generated using this Service in AI classrooms.",
        strong: true,
      },
    ],
  },
];

export const AI_SERVICE_AGREEMENT_DATES = {
  updatedAt: "May 20, 2026",
  effectiveAt: "May 20, 2026",
};