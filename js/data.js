window.CBWB = {
  brand: {
    title: "cbwb",
    tagline: "Семь раз отрежь, сорок девять отмерь",
    addressLabel: "Наш адрес",
    address: "Москва, улица Большая Ордынка, 40 ст4",
    hero: ["Исследуем", "Проектируем", "Внедряем"],
    bodyPlaceholder: "Съешь ещё этих мягких французских булок, да выпей же чаю",
  },
  audience: [
    { value: "70 тыс. +", label: "Пунктов выдачи" },
    { value: "10 тыс. +", label: "Франчайзи" },
    { value: "150 тыс. +", label: "Сотрудников пунктов выдачи" },
  ],
  aboutTaxonomy: [
    {
      title: "Брэндинг",
      items: [
        "Оформление входной группы",
        "1001 фасад",
        "Талисман пункта выдачи",
        "Одежда сотрудников",
        "Велком пак для франчайзи",
        "Мерч",
      ],
    },
    {
      title: "Цифровые продукты",
      items: [
        "Руководство по дизайну и оформлению пунктов выдачи",
        "3Д тур по пункту выдачи",
      ],
    },
    {
      title: "Интерьеры",
      items: [
        "Дизайн пунктов выдачи",
        "101 дизайн проект ПВЗ",
        "ПВЗ без сотрудников",
        "Почта России + ВБ",
        "Офисный пункт выдачи",
        "Интерьер вб банка",
      ],
    },
    {
      title: "Визуальная коммуникация",
      items: [
        "Новогоднее оформление",
        "ПОСы",
        "Имиджевые постеры",
        "Графика для инструкций",
      ],
    },
  ],
  team: [
    { icon: "eye", lines: ["Проектные менджеры"] },
    { icon: "triangle", lines: ["Архитекторы", "Проектировщики"] },
    {
      icon: "flower",
      lines: ["Графические дизайнеры", "Веб дизайнеры Визуализаторы"],
    },
    { icon: "tools", lines: ["Строители", "Мерчандайзеры"] },
  ],
  /** Home project cards + routes (логика kilt-bliss figma.site) */
  homeProjects: [
    {
      path: "/project-mascot",
      title: "Виша",
      subtitle: "Маскот Wildberries",
      previewImages: [
        "project-mascot/img/home/visha-loyalty.webp",
        "project-mascot/img/home/visha-new-year.webp",
        "project-mascot/img/home/visha-astronaut.webp",
      ],
    },
    {
      path: "/project-facade",
      title: "Брендинг входной группы",
      subtitle: "Брендинг",
      thumbs: [
        "9ba469db78ba54a1dd14dd995007bc03887e8fd4",
        "39af72fb5c7f10681ed225890f269d2e0a4ce963",
        "8e5d3371a9a935629c3da4a6e7e9e092769014d9",
      ],
    },
    {
      path: "/project-grafica",
      title: "Брендирование интерьера",
      subtitle: "Коммуникация",
      thumbs: [
        "40c31ef225a2fcaa12e9341500132de877600462",
        "b8679f0ba3b157a0488acb8438004ef6fe40a360",
        "c2342fccfca9396e0be9fdf21e9d931e69f2d5bc",
      ],
    },
    {
      path: "/project-guide",
      title: "Руководство по ремонту пункта выдачи",
      subtitle: "",
      thumbs: [
        "298c3c59b51c012705bb0faba3200d6d9f11517f",
        "c6ca60d3458d4a1182952d8c067341451e3d57bf",
        "5d6d805d37c47ff3aa11ffd979adbb40a6adffaa",
      ],
    },
    {
      path: "/project-merch",
      title: "Мерчь",
      subtitle: "Фирменные товары для сотрудников и фанатов бренда",
      thumbs: [
        "5812e9786a0e221f0f8a9a95883818211670e11d",
        "0ed15a6527e013bb152b14e959560ce2ffd32ecb",
        "c954632c7c2f31a21611ef3ebd6d3a9ec0878917",
      ],
    },
    {
      path: "/project-smart-pvz",
      title: "Пункт выдачи без сотрудников",
      subtitle: "Интерьер, брендинг",
      thumbs: [
        "53bf8a04e033571281593048ae75336811e665ea",
        "f821604dc0523c0fffa627f54e363940cf7bb566",
        "0b52e7c25280e24d5ec5b17a9f8bf478ed805cc7",
      ],
    },
  ],
  projects: {
    "/project-mascot": {
      title: "Ягодка",
      tags: ["Талисман пункта выдачи"],
      gallery: [
        { type: "full", src: "bf7154ddf5636502c1baecf9526431584fed51f0" },
        {
          type: "row",
          src: [
            "4330ad25a29ad1ec7b4d88b62841ff15a413d7ed",
            "a15b43e97fcb3a3a418db43ca82f109e376974d1",
          ],
        },
        { type: "full", src: "a67cd557c6f3af0aa9391850b910ce76f1b67e9d" },
        {
          type: "row",
          src: [
            "301ffed6d12f8fe87a000d77cc139d6002736fe6",
            "69dc1c23789ccd0f13bb6eb4f656bacce4e6965f",
          ],
        },
        { type: "full", src: "2063b000a3cb22a5d0c1a94a400b0e16d3356a0c" },
      ],
      related: [
        "702894f518580db1dd32512e6637755c262104e3",
        "40c31ef225a2fcaa12e9341500132de877600462",
        "c6ca60d3458d4a1182952d8c067341451e3d57bf",
      ],
      relatedHrefs: ["/project-facade", "/project-grafica", "/project-guide"],
    },
    "/project-facade": {
      title: "Брендинг\nвходной группы",
      tags: ["Брендинг"],
      gallery: [
        { type: "full", src: "9ba469db78ba54a1dd14dd995007bc03887e8fd4" },
        {
          type: "row",
          src: [
            "8e5d3371a9a935629c3da4a6e7e9e092769014d9",
            "e7124e513edcdbcc62ca77e8190983f49063f84c",
          ],
        },
        { type: "full", src: "88b2693dac38c134d05db47a60e03afebe5788ef" },
        {
          type: "row",
          src: [
            "43e0645ccfd38e185243b9fa8bdbea1c3231aa1b",
            "3585a7a50c7d73c0c9efe09c7561bfc9d8484dcf",
          ],
        },
        {
          type: "row",
          src: [
            "36beb8099efbb751da8091e3fb36e343f0e95326",
            "6b6d9f5b975d20a8a36302cfbcb31b3c2cb34d2c",
          ],
        },
      ],
      related: [
        "702894f518580db1dd32512e6637755c262104e3",
        "40c31ef225a2fcaa12e9341500132de877600462",
        "5812e9786a0e221f0f8a9a95883818211670e11d",
      ],
      relatedHrefs: ["/project-mascot", "/project-grafica", "/project-merch"],
    },
    "/project-grafica": {
      title: "Графический дизайн",
      tags: ["Брендинг"],
      gallery: [
        { type: "full", src: "40c31ef225a2fcaa12e9341500132de877600462" },
        {
          type: "row",
          src: [
            "1c8e47e1a536f835d88e75c78daa5e742344d40d",
            "b8679f0ba3b157a0488acb8438004ef6fe40a360",
          ],
        },
        { type: "full", src: "0b6db56a81979127517c298139379c9b01bcd87e" },
        {
          type: "row",
          src: [
            "c526e83a89a8d5208daacae3c27d0ef22745cca9",
            "fec8ec79edc82c7f3fc599c7f6631d9556a76d92",
          ],
        },
        {
          type: "row",
          src: [
            "c2342fccfca9396e0be9fdf21e9d931e69f2d5bc",
            "1398e71cf89955339cd6f971ae7e73f7a74c81c8",
          ],
        },
      ],
      related: [
        "663299d27489c628b4008765e85083530de6ad88",
        "c6ca60d3458d4a1182952d8c067341451e3d57bf",
        "53bf8a04e033571281593048ae75336811e665ea",
      ],
      relatedHrefs: ["/project-facade", "/project-guide", "/project-smart-pvz"],
    },
    "/project-guide": {
      title: "Руководство по дизайну и ремонту пункта выдачи",
      tags: [
        "Многостраничное издание",
        "Графический дизайн",
        "Иллюстрации",
      ],
      gallery: [
        { type: "full", src: "298c3c59b51c012705bb0faba3200d6d9f11517f" },
        {
          type: "row",
          src: [
            "b392213d53ca5feadcb885a113f81ff9330582c8",
            "43d2758b9b09c6f4c109e953e7b492ca7cf35af0",
          ],
        },
        { type: "full", src: "f79e35c69f21a11359b226ca7b41ad9dd28197c4" },
        {
          type: "row",
          src: [
            "5d6d805d37c47ff3aa11ffd979adbb40a6adffaa",
            "3dae47d49883621fcee33e112abf635d6941fd5b",
          ],
        },
        {
          type: "row",
          src: [
            "d8dd237ab7f21b4dfc9f84aab849a4d063d67890",
            "778c7091feeafe88299d6051771ca8cdb11cb61b",
          ],
        },
      ],
      related: [
        "c6ca60d3458d4a1182952d8c067341451e3d57bf",
        "5812e9786a0e221f0f8a9a95883818211670e11d",
        "bf7154ddf5636502c1baecf9526431584fed51f0",
      ],
      relatedHrefs: ["/project-grafica", "/project-merch", "/project-mascot"],
    },
    "/project-merch": {
      title: "Мерч",
      tags: ["Графический дизайн", "Пром дизайн"],
      gallery: [
        { type: "full", src: "806068d4978847e2958a29f5a334f768559fbca9" },
        {
          type: "row",
          src: [
            "0ed15a6527e013bb152b14e959560ce2ffd32ecb",
            "42ba54c1d907ea44e752ebcbdb310564a5824f9e",
          ],
        },
        { type: "full", src: "65966ebdff4e7f25226061552042770f2db1544a" },
        {
          type: "row",
          src: [
            "c954632c7c2f31a21611ef3ebd6d3a9ec0878917",
            "8e4cf0b1adbe5065cfca4d763408b935fdedfb2d",
          ],
        },
        { type: "full", src: "60312ab278fd1b04b29485e0261c9868ce7f7fe8" },
      ],
      related: [
        "2e9e5c3d8624c00c40da61f3cbb9dff3528c033a",
        "5812e9786a0e221f0f8a9a95883818211670e11d",
        "bf7154ddf5636502c1baecf9526431584fed51f0",
      ],
      relatedHrefs: ["/project-guide", "/project-mascot", "/project-facade"],
    },
    "/project-smart-pvz": {
      title: "Пунк выдачи без сотрудников",
      tags: ["Брендинг", "Интерьер", "Мебель"],
      gallery: [
        { type: "full", src: "53bf8a04e033571281593048ae75336811e665ea" },
        {
          type: "row",
          src: [
            "72d79ae627930ec16e6c668066fdd0819b9b0621",
            "0d4df1026f3a39bb596838607901941a5ebd2852",
          ],
        },
        { type: "full", src: "f821604dc0523c0fffa627f54e363940cf7bb566" },
        {
          type: "row",
          src: [
            "462b06e842519f1e00d6169247bd429c80eebe02",
            "0b52e7c25280e24d5ec5b17a9f8bf478ed805cc7",
          ],
        },
        {
          type: "row",
          src: [
            "a35cdd7c011658f374740fbc01fa0abf09ca96f0",
            "ce39add37f0daaa8da11df419f989a1fc92ec003",
          ],
        },
      ],
      related: [
        "bf7154ddf5636502c1baecf9526431584fed51f0",
        "702894f518580db1dd32512e6637755c262104e3",
        "40c31ef225a2fcaa12e9341500132de877600462",
      ],
      relatedHrefs: ["/project-mascot", "/project-facade", "/project-grafica"],
    },
  },
};
