// 五级词汇元数据
export const LEVEL_ORDER = ["cet4", "cet6", "ielts", "nawl", "ai"];

export const LEVEL_META = {
  cet4: { short: "CET-4", label: "四级核心" },
  cet6: { short: "CET-6", label: "六级核心" },
  ielts: { short: "IELTS", label: "雅思 / 考研" },
  nawl: { short: "NAWL", label: "学术词表" },
  ai: { short: "AI", label: "AI 科技词" },
};

// 精选词典：覆盖 6 场真实 AI 演讲核心词与常用科技/学术词
// 格式：{ word, phonetic, levels, meaning }
const RAW_ENTRIES = [
  // ---- Sam Altman (Senate Hearing) ----
  { word: "attic", phonetic: "/ˈætɪk/", levels: ["cet6", "ielts"], meaning: "n. 阁楼，顶楼" },
  { word: "brick", phonetic: "/brɪk/", levels: ["cet4"], meaning: "n. 砖，砖块；积木" },
  { word: "suburb", phonetic: "/ˈsʌbɜːrb/", levels: ["cet4", "cet6"], meaning: "n. 市郊，郊区住宅区" },
  { word: "nerd", phonetic: "/nɜːrd/", levels: ["ielts"], meaning: "n. （某领域的）痴迷者，书呆子" },
  { word: "boom", phonetic: "/buːm/", levels: ["cet6", "ielts"], meaning: "n. 繁荣，热潮；v. 迅速发展" },
  { word: "program", phonetic: "/ˈproʊɡræm/", levels: ["cet4", "ai"], meaning: "v. 编程；n. 程序，项目" },
  { word: "innovation", phonetic: "/ˌɪnəˈveɪʃn/", levels: ["cet6", "nawl", "ai"], meaning: "n. 创新，革新" },
  { word: "experience", phonetic: "/ɪkˈspɪriəns/", levels: ["cet4"], meaning: "n. 经历，经验；v. 体验" },
  { word: "found", phonetic: "/faʊnd/", levels: ["cet4", "nawl"], meaning: "v. 建立，创立（过去式 founded）" },
  { word: "entrepreneurship", phonetic: "/ˌɑːntrəprəˈnɜːrʃɪp/", levels: ["ielts", "nawl"], meaning: "n. 创业精神，企业家才能" },
  { word: "spirit", phonetic: "/ˈspɪrɪt/", levels: ["cet4"], meaning: "n. 精神，气质，灵魂" },
  { word: "revolution", phonetic: "/ˌrevəˈluːʃn/", levels: ["cet4", "cet6"], meaning: "n. 革命，巨大变革" },
  { word: "honor", phonetic: "/ˈɑːnər/", levels: ["cet4"], meaning: "n. 荣幸，荣誉；v. 尊敬" },
  { word: "accident", phonetic: "/ˈæksɪdənt/", levels: ["cet4"], meaning: "n. 偶然，意外（no accident 绝非偶然）" },
  { word: "policy", phonetic: "/ˈpɑːləsi/", levels: ["cet4", "nawl"], meaning: "n. 政策，方针" },
  { word: "incredible", phonetic: "/ɪnˈkredəbl/", levels: ["cet6"], meaning: "adj. 难以置信的，极好的" },
  { word: "chip", phonetic: "/tʃɪp/", levels: ["cet4", "ai"], meaning: "n. 芯片，集成电路" },
  { word: "straight", phonetic: "/streɪt/", levels: ["cet4"], meaning: "adj. 直的；adv. 直接地" },
  { word: "supportive", phonetic: "/səˈpɔːrtɪv/", levels: ["cet6", "ielts"], meaning: "adj. 支持的，给予帮助的" },
  { word: "fusion", phonetic: "/ˈfjuːʒn/", levels: ["ielts", "nawl"], meaning: "n. 核聚变；融合" },
  { word: "infrastructure", phonetic: "/ˈɪnfrəstrʌktʃər/", levels: ["cet6", "ielts", "nawl"], meaning: "n. 基础设施" },
  { word: "abundant", phonetic: "/əˈbʌndənt/", levels: ["cet6", "ielts"], meaning: "adj. 丰富的，充裕的" },
  { word: "decade", phonetic: "/ˈdekeɪd/", levels: ["cet4", "nawl"], meaning: "n. 十年" },
  { word: "usher", phonetic: "/ˈʌʃər/", levels: ["ielts"], meaning: "v. 引领，迎来（usher in）" },
  { word: "dual", phonetic: "/ˈduːəl/", levels: ["ielts", "nawl"], meaning: "adj. 双重的，二元的" },
  { word: "deviate", phonetic: "/ˈdiːvieɪt/", levels: ["ielts", "nawl"], meaning: "v. 偏离，脱离（deviate from script）" },
  { word: "testimony", phonetic: "/ˈtestɪmoʊni/", levels: ["ielts", "nawl"], meaning: "n. 证词，听证陈述" },
  { word: "embarrassing", phonetic: "/ɪmˈbærəsɪŋ/", levels: ["cet4", "cet6"], meaning: "adj. 令人尴尬的，难堪的" },
  { word: "operate", phonetic: "/ˈɑːpəreɪt/", levels: ["cet4"], meaning: "v. 操作，运转，运营" },
  { word: "launch", phonetic: "/lɔːntʃ/", levels: ["cet4", "cet6"], meaning: "v. 发布，启动，发射" },
  { word: "globally", phonetic: "/ˈɡloʊbəli/", levels: ["cet6", "nawl"], meaning: "adv. 在全球范围内" },
  { word: "critical", phonetic: "/ˈkrɪtɪkl/", levels: ["cet4", "nawl"], meaning: "adj. 至关重要的，关键的" },
  { word: "investment", phonetic: "/ɪnˈvestmənt/", levels: ["cet4", "nawl"], meaning: "n. 投资，投入" },
  { word: "facility", phonetic: "/fəˈsɪləti/", levels: ["cet6", "nawl"], meaning: "n. 设施，场所，训练中心" },
  { word: "supply", phonetic: "/səˈplaɪ/", levels: ["cet4"], meaning: "n. 供应（supply chain 供应链）；v. 提供" },
  { word: "rack", phonetic: "/ræk/", levels: ["cet6", "ai"], meaning: "n. 机架，服务器机柜" },
  { word: "shape", phonetic: "/ʃeɪp/", levels: ["cet4"], meaning: "v. 塑造，决定；n. 形状" },
  { word: "inspired", phonetic: "/ɪnˈspaɪərd/", levels: ["cet4", "cet6"], meaning: "adj. 受到鼓舞的，获得灵感的" },
  { word: "magic", phonetic: "/ˈmædʒɪk/", levels: ["cet4"], meaning: "n. 魅力，魔力；adj. 神奇的" },
  { word: "productive", phonetic: "/prəˈdʌktɪv/", levels: ["cet6", "nawl"], meaning: "adj. 高产的，富有成效的" },
  { word: "medical", phonetic: "/ˈmedɪkl/", levels: ["cet4"], meaning: "adj. 医学的，医疗的" },
  { word: "scientist", phonetic: "/ˈsaɪəntɪst/", levels: ["cet4"], meaning: "n. 科学家" },
  { word: "darkness", phonetic: "/ˈdɑːrknəs/", levels: ["cet4"], meaning: "n. 黑暗，无光" },
  { word: "sunlight", phonetic: "/ˈsʌnlaɪt/", levels: ["cet4"], meaning: "n. 阳光，日光" },
  { word: "surface", phonetic: "/ˈsɜːrfɪs/", levels: ["cet4"], meaning: "n. 表面，海面" },
  { word: "ocean", phonetic: "/ˈoʊʃn/", levels: ["cet4"], meaning: "n. 海洋，大洋" },
  { word: "chess", phonetic: "/tʃes/", levels: ["cet4"], meaning: "n. 国际象棋" },
  { word: "square", phonetic: "/skwer/", levels: ["cet4"], meaning: "n. 方格，广场；adj. 正方形的" },
  { word: "physically", phonetic: "/ˈfɪzɪkli/", levels: ["cet4", "nawl"], meaning: "adv. 物理上，亲手，身体上" },
  { word: "inanimate", phonetic: "/ɪnˈænɪmət/", levels: ["ielts"], meaning: "adj. 无生命的" },
  { word: "lump", phonetic: "/lʌmp/", levels: ["cet6"], meaning: "n. 块，团" },
  { word: "admittedly", phonetic: "/ədˈmɪtɪdli/", levels: ["ielts", "nawl"], meaning: "adv. 诚然，不可否认地" },
  { word: "bachelor", phonetic: "/ˈbætʃələr/", levels: ["cet4", "cet6"], meaning: "n. 学士，本科生" },
  { word: "definitely", phonetic: "/ˈdefɪnətli/", levels: ["cet4"], meaning: "adv. 肯定地，明确地" },
  { word: "material", phonetic: "/məˈtɪriəl/", levels: ["cet4"], meaning: "n. 素材，材料" },
  { word: "awesome", phonetic: "/ˈɔːsəm/", levels: ["cet6"], meaning: "adj. 极好的，令人惊叹的" },
  { word: "fixed", phonetic: "/fɪkst/", levels: ["cet4"], meaning: "adj. 固定的，不变的" },
  { word: "condition", phonetic: "/kənˈdɪʃn/", levels: ["cet4"], meaning: "n. 条件，状况" },
  { word: "plenty", phonetic: "/ˈplenti/", levels: ["cet4"], meaning: "n. 大量，充足" },
  { word: "royal", phonetic: "/ˈrɔɪəl/", levels: ["cet4"], meaning: "adj. 皇室的，王家的" },
  { word: "laureate", phonetic: "/ˈlɔːriət/", levels: ["ielts"], meaning: "n. （诺贝尔等）获奖者，桂冠得主" },
  { word: "excellence", phonetic: "/ˈeksələns/", levels: ["cet6"], meaning: "n. 卓越；阁下（Excellencies）" },
  { word: "virus", phonetic: "/ˈvaɪrəs/", levels: ["cet4", "cet6"], meaning: "n. 病毒" },
  { word: "weapon", phonetic: "/ˈwepən/", levels: ["cet4"], meaning: "n. 武器" },
  { word: "science", phonetic: "/ˈsaɪəns/", levels: ["cet4"], meaning: "n. 科学" },
  { word: "fiction", phonetic: "/ˈfɪkʃn/", levels: ["cet4", "cet6"], meaning: "n. 小说，虚构（science fiction 科幻）" },

  // ---- Jensen Huang (Stanford GSB) ----
  { word: "expectation", phonetic: "/ˌekspekˈteɪʃn/", levels: ["cet4", "cet6"], meaning: "n. 期望，预期" },
  { word: "resilience", phonetic: "/rɪˈzɪliəns/", levels: ["ielts", "nawl"], meaning: "n. 韧性，抗挫折能力，复原力" },
  { word: "advantage", phonetic: "/ədˈvæntɪdʒ/", levels: ["cet4"], meaning: "n. 优势，好处" },
  { word: "deserve", phonetic: "/dɪˈzɜːrv/", levels: ["cet4", "cet6"], meaning: "v. 值得，应得" },
  { word: "graduate", phonetic: "/ˈɡrædʒuət/", levels: ["cet4"], meaning: "n. 毕业生；v. 毕业" },
  { word: "tuition", phonetic: "/tuˈɪʃn/", levels: ["cet6", "ielts"], meaning: "n. 学费" },
  { word: "institution", phonetic: "/ˌɪnstɪˈtuːʃn/", levels: ["cet6", "nawl"], meaning: "n. 机构，知名学府，制度" },
  { word: "surround", phonetic: "/səˈraʊnd/", levels: ["cet4"], meaning: "v. 围绕，包围" },
  { word: "unfortunately", phonetic: "/ʌnˈfɔːrtʃənətli/", levels: ["cet4"], meaning: "adv. 不幸地，遗憾的是" },
  { word: "suffering", phonetic: "/ˈsʌfərɪŋ/", levels: ["cet6", "ielts"], meaning: "n. 痛苦，磨难，苦难" },
  { word: "fortunate", phonetic: "/ˈfɔːrtʃənət/", levels: ["cet4"], meaning: "adj. 幸运的" },
  { word: "setback", phonetic: "/ˈsetbæk/", levels: ["cet6", "ielts"], meaning: "n. 挫折，阻碍，倒退" },
  { word: "glee", phonetic: "/ɡliː/", levels: ["ielts"], meaning: "n. 欢喜，高兴（with great glee）" },
  { word: "refine", phonetic: "/rɪˈfaɪn/", levels: ["cet6", "ielts", "nawl"], meaning: "v. 淬炼，精炼，改进" },
  { word: "character", phonetic: "/ˈkærəktər/", levels: ["cet4", "cet6"], meaning: "n. 品格，性格，毅力" },
  { word: "greatness", phonetic: "/ˈɡreɪtnəs/", levels: ["cet6"], meaning: "n. 伟大，卓越" },
  { word: "intelligence", phonetic: "/ɪnˈtelɪdʒəns/", levels: ["cet4", "ai"], meaning: "n. 智力，智能" },
  { word: "ample", phonetic: "/ˈæmpl/", levels: ["cet6", "ielts"], meaning: "adj. 充足的，大量的" },
  { word: "dose", phonetic: "/doʊs/", levels: ["cet6", "ielts"], meaning: "n. 一剂，一份，剂量" },

  // ---- Andrej Karpathy (YC Software 3.0) ----
  { word: "era", phonetic: "/ˈɪrə/", levels: ["cet6", "ielts"], meaning: "n. 时代，纪元" },
  { word: "unique", phonetic: "/juˈniːk/", levels: ["cet4"], meaning: "adj. 独特的，独一无二的" },
  { word: "fundamentally", phonetic: "/ˌfʌndəˈmentəli/", levels: ["cet6", "nawl"], meaning: "adv. 从根本上，本质上" },
  { word: "industry", phonetic: "/ˈɪndəstri/", levels: ["cet4"], meaning: "n. 行业，工业，产业" },
  { word: "roughly", phonetic: "/ˈrʌfli/", levels: ["cet4"], meaning: "adv. 大致，粗略地" },
  { word: "rapidly", phonetic: "/ˈræpɪdli/", levels: ["cet4"], meaning: "adv. 迅速地，快速地" },
  { word: "rewrite", phonetic: "/ˌriːˈraɪt/", levels: ["cet4", "ai"], meaning: "v. 重写，改写" },
  { word: "realm", phonetic: "/relm/", levels: ["ielts", "nawl"], meaning: "n. 领域，范畴，王国" },
  { word: "instruction", phonetic: "/ɪnˈstrʌkʃn/", levels: ["cet4", "ai"], meaning: "n. 指令，说明，指导" },
  { word: "repository", phonetic: "/rɪˈpɑːzətɔːri/", levels: ["nawl", "ai"], meaning: "n. 代码仓库，知识库" },
  { word: "observe", phonetic: "/əbˈzɜːrv/", levels: ["cet4", "nawl"], meaning: "v. 观察，注意到" },
  { word: "neural", phonetic: "/ˈnʊrəl/", levels: ["nawl", "ai"], meaning: "adj. 神经的（neural network 神经网络）" },
  { word: "network", phonetic: "/ˈnetwɜːrk/", levels: ["cet4", "ai"], meaning: "n. 网络" },
  { word: "weight", phonetic: "/weɪt/", levels: ["cet4", "ai"], meaning: "n. 权重（机器学习模型参数）；重量" },
  { word: "dataset", phonetic: "/ˈdeɪtəset/", levels: ["nawl", "ai"], meaning: "n. 数据集" },
  { word: "optimizer", phonetic: "/ˈɑːptɪmaɪzər/", levels: ["nawl", "ai"], meaning: "n. 优化器（深度学习训练组件）" },
  { word: "parameter", phonetic: "/pəˈræmɪtər/", levels: ["ielts", "nawl", "ai"], meaning: "n. 参数，界限" },
  { word: "classifier", phonetic: "/ˈklæsɪfaɪər/", levels: ["nawl", "ai"], meaning: "n. 分类器" },
  { word: "equivalent", phonetic: "/ɪˈkwɪvələnt/", levels: ["cet6", "nawl"], meaning: "n. 等价物，对应物；adj. 相等的" },
  { word: "visualize", phonetic: "/ˈvɪʒuəlaɪz/", levels: ["cet6", "nawl", "ai"], meaning: "v. 可视化，设想" },
  { word: "programmable", phonetic: "/ˈproʊɡræməbl/", levels: ["nawl", "ai"], meaning: "adj. 可编程的" },
  { word: "category", phonetic: "/ˈkætəɡɔːri/", levels: ["cet4", "nawl"], meaning: "n. 类别，范畴" },
  { word: "tune", phonetic: "/tuːn/", levels: ["cet6", "ai"], meaning: "v. 调优，微调（fine-tune）" },
  { word: "framing", phonetic: "/ˈfreɪmɪŋ/", levels: ["nawl"], meaning: "n. 框架，表述视角" },

  // ---- Demis Hassabis (Nobel Chemistry Lecture) ----
  { word: "central", phonetic: "/ˈsentrəl/", levels: ["cet4"], meaning: "adj. 核心的，中心的" },
  { word: "approach", phonetic: "/əˈproʊtʃ/", levels: ["cet4", "nawl"], meaning: "n. 方法，路径；v. 接近" },
  { word: "industrial", phonetic: "/ɪnˈdʌstriəl/", levels: ["cet4"], meaning: "adj. 工业的，产业的" },
  { word: "mission", phonetic: "/ˈmɪʃn/", levels: ["cet4", "cet6"], meaning: "n. 使命，任务" },
  { word: "vision", phonetic: "/ˈvɪʒn/", levels: ["cet4", "cet6"], meaning: "n. 愿景，远见；视觉" },
  { word: "artificial", phonetic: "/ˌɑːrtɪˈfɪʃl/", levels: ["cet4", "ai"], meaning: "adj. 人工的，人造的" },
  { word: "initially", phonetic: "/ɪˈnɪʃəli/", levels: ["cet6", "nawl"], meaning: "adv. 最初，起初" },
  { word: "proving", phonetic: "/ˈpruːvɪŋ/", levels: ["ielts"], meaning: "adj. 试验的（proving ground 试验场）" },
  { word: "generate", phonetic: "/ˈdʒenəreɪt/", levels: ["cet4", "nawl", "ai"], meaning: "v. 生成，产生" },
  { word: "specify", phonetic: "/ˈspesɪfaɪ/", levels: ["cet6", "nawl"], meaning: "v. 明确指定，具体说明" },
  { word: "objective", phonetic: "/əbˈdʒektɪv/", levels: ["cet4", "nawl", "ai"], meaning: "n. 目标，优化目标；adj. 客观的" },
  { word: "metric", phonetic: "/ˈmetrɪk/", levels: ["ielts", "nawl", "ai"], meaning: "n. 指标，衡量标准" },
  { word: "maximize", phonetic: "/ˈmæksɪmaɪz/", levels: ["cet6", "nawl", "ai"], meaning: "v. 最大化" },
  { word: "algorithmic", phonetic: "/ˌælɡəˈrɪðmɪk/", levels: ["nawl", "ai"], meaning: "adj. 算法的" },
  { word: "pinnacle", phonetic: "/ˈpɪnəkl/", levels: ["ielts"], meaning: "n. 顶峰，巅峰" },
  { word: "pioneer", phonetic: "/ˌpaɪəˈnɪr/", levels: ["cet6", "ielts"], meaning: "n. 先驱，开拓者；v. 开创" },
  { word: "ancient", phonetic: "/ˈeɪnʃənt/", levels: ["cet4"], meaning: "adj. 古老的，古代的" },
  { word: "complex", phonetic: "/kəmˈpleks/", levels: ["cet4", "nawl"], meaning: "adj. 复杂的" },
  { word: "devise", phonetic: "/dɪˈvaɪz/", levels: ["cet6", "ielts", "nawl"], meaning: "v. 设计，发明，想出" },
  { word: "fascinated", phonetic: "/ˈfæsɪneɪtɪd/", levels: ["cet6"], meaning: "adj. 入迷的，着迷的" },
  { word: "intrigued", phonetic: "/ɪnˈtriːɡd/", levels: ["ielts"], meaning: "adj. 产生浓厚兴趣的，好奇的" },
  { word: "independently", phonetic: "/ˌɪndɪˈpendəntli/", levels: ["cet4"], meaning: "adv. 独立地，自主地" },
  { word: "hooked", phonetic: "/hʊkt/", levels: ["ielts"], meaning: "adj. 上瘾的，深陷其中的" },

  // ---- Geoffrey Hinton (Nobel Banquet Speech) ----
  { word: "committee", phonetic: "/kəˈmɪti/", levels: ["cet4"], meaning: "n. 委员会" },
  { word: "recognize", phonetic: "/ˈrekəɡnaɪz/", levels: ["cet4"], meaning: "v. 表彰，认可；认出" },
  { word: "dramatic", phonetic: "/drəˈmætɪk/", levels: ["cet6", "ielts"], meaning: "adj. 显著的，戏剧性的，急剧的" },
  { word: "computational", phonetic: "/ˌkɑːmpjuˈteɪʃənl/", levels: ["nawl", "ai"], meaning: "adj. 计算的，计算科学的" },
  { word: "excel", phonetic: "/ɪkˈsel/", levels: ["cet6", "ielts"], meaning: "v. 擅长，胜过（excel at）" },
  { word: "intuition", phonetic: "/ˌɪntuˈɪʃn/", levels: ["ielts", "nawl"], meaning: "n. 直觉，洞察力" },
  { word: "reasoning", phonetic: "/ˈriːzənɪŋ/", levels: ["cet6", "nawl", "ai"], meaning: "n. 推理，逻辑思考" },
  { word: "enable", phonetic: "/ɪˈneɪbl/", levels: ["cet4", "nawl"], meaning: "v. 使能够，赋能" },
  { word: "knowledgeable", phonetic: "/ˈnɑːlɪdʒəbl/", levels: ["cet6"], meaning: "adj. 博学的，知识渊博的" },
  { word: "productivity", phonetic: "/ˌproʊdʌkˈtɪvəti/", levels: ["cet6", "nawl"], meaning: "n. 生产力，效率" },
  { word: "benefit", phonetic: "/ˈbenɪfɪt/", levels: ["cet4", "nawl"], meaning: "n. 好处，收益；v. 受益" },
  { word: "equally", phonetic: "/ˈiːkwəli/", levels: ["cet4"], meaning: "adv. 平等地，均等地" },
  { word: "humanity", phonetic: "/hjuːˈmænəti/", levels: ["cet6", "ielts"], meaning: "n. 人类，人性" },
  { word: "divisive", phonetic: "/dɪˈvaɪsɪv/", levels: ["ielts", "nawl"], meaning: "adj. 造成分裂的，引起分歧的" },
  { word: "indignant", phonetic: "/ɪnˈdɪɡnənt/", levels: ["ielts"], meaning: "adj. 愤慨的，义愤填膺的" },
  { word: "authoritarian", phonetic: "/əˌθɔːrəˈteriən/", levels: ["ielts", "nawl"], meaning: "adj. 专制的，威权的" },
  { word: "surveillance", phonetic: "/sərˈveɪləns/", levels: ["ielts", "nawl"], meaning: "n. 监视，监控" },
  { word: "cyber", phonetic: "/ˈsaɪbər/", levels: ["ai"], meaning: "adj. 网络的，赛博空间的" },
  { word: "phishing", phonetic: "/ˈfɪʃɪŋ/", levels: ["ai"], meaning: "n. 网络钓鱼攻击" },
  { word: "lethal", phonetic: "/ˈliːθl/", levels: ["ielts"], meaning: "adj. 致命的" },
  { word: "horrendous", phonetic: "/həˈrendəs/", levels: ["ielts"], meaning: "adj. 骇人听闻的，极其可怕的" },
  { word: "maim", phonetic: "/meɪm/", levels: ["ielts"], meaning: "v. 使残废，重伤" },
  { word: "urgent", phonetic: "/ˈɜːrdʒənt/", levels: ["cet4", "cet6"], meaning: "adj. 紧迫的，紧急的" },
  { word: "forceful", phonetic: "/ˈfɔːrsfl/", levels: ["ielts"], meaning: "adj. 有力的，强硬的" },
  { word: "existential", phonetic: "/ˌeɡzɪˈstenʃl/", levels: ["ielts", "nawl", "ai"], meaning: "adj. 生存的，关乎存亡的" },
  { word: "threat", phonetic: "/θret/", levels: ["cet4"], meaning: "n. 威胁，隐患" },
  { word: "priority", phonetic: "/praɪˈɔːrəti/", levels: ["cet6", "nawl"], meaning: "n. 优先事项，首要任务" },
  { word: "motivate", phonetic: "/ˈmoʊtɪveɪt/", levels: ["cet6", "nawl"], meaning: "v. 激励，驱使" },
  { word: "profit", phonetic: "/ˈprɑːfɪt/", levels: ["cet4"], meaning: "n. 利润，利益" },
  { word: "evidence", phonetic: "/ˈevɪdəns/", levels: ["cet4", "nawl"], meaning: "n. 证据，迹象" },

  // ---- Fei-Fei Li (TED Spatial Intelligence) ----
  { word: "spatial", phonetic: "/ˈspeɪʃl/", levels: ["ielts", "nawl", "ai"], meaning: "adj. 空间的（spatial intelligence 空间智能）" },
  { word: "pure", phonetic: "/pjʊr/", levels: ["cet4"], meaning: "adj. 纯粹的，纯洁的" },
  { word: "endless", phonetic: "/ˈendləs/", levels: ["cet4"], meaning: "adj. 无尽的，无穷的" },
  { word: "vision", phonetic: "/ˈvɪʒn/", levels: ["cet4", "ai"], meaning: "n. 视觉；愿景" },
  { word: "penetrate", phonetic: "/ˈpenətreɪt/", levels: ["cet6", "ielts", "nawl"], meaning: "v. 穿透，渗入" },
  { word: "ancient", phonetic: "/ˈeɪnʃənt/", levels: ["cet4"], meaning: "adj. 古老的" },
  { word: "retina", phonetic: "/ˈretɪnə/", levels: ["ielts", "nawl"], meaning: "n. 视网膜" },
  { word: "cornea", phonetic: "/ˈkɔːrniə/", levels: ["nawl"], meaning: "n. 角膜" },
  { word: "lens", phonetic: "/lenz/", levels: ["cet4", "cet6"], meaning: "n. 晶状体；镜头" },
  { word: "concept", phonetic: "/ˈkɑːnsept/", levels: ["cet4", "nawl"], meaning: "n. 概念，观念" },
  { word: "organism", phonetic: "/ˈɔːrɡənɪzəm/", levels: ["cet6", "ielts", "nawl"], meaning: "n. 有机体，生物" },
  { word: "perceive", phonetic: "/pərˈsiːv/", levels: ["cet6", "ielts", "nawl"], meaning: "v. 感知，察觉，理解" },
  { word: "reality", phonetic: "/riˈæləti/", levels: ["cet4"], meaning: "n. 现实，真实世界" },
  { word: "evolution", phonetic: "/ˌevəˈluːʃn/", levels: ["cet6", "ielts", "nawl"], meaning: "n. 进化，演变" },
  { word: "explosion", phonetic: "/ɪkˈsploʊʒn/", levels: ["cet4", "cet6"], meaning: "n. 爆发，激增" },
  { word: "fossil", phonetic: "/ˈfɑːsl/", levels: ["cet6", "ielts"], meaning: "n. 化石" },
  { word: "passive", phonetic: "/ˈpæsɪv/", levels: ["cet4", "cet6"], meaning: "adj. 被动的，消极的" },
  { word: "active", phonetic: "/ˈæktɪv/", levels: ["cet4"], meaning: "adj. 主动的，活跃的" },
  { word: "insight", phonetic: "/ˈɪnsaɪt/", levels: ["cet6", "ielts", "nawl"], meaning: "n. 洞察力，深刻见解" },
  { word: "nervous", phonetic: "/ˈnɜːrvəs/", levels: ["cet4"], meaning: "adj. 神经系统的；紧张的" },
  { word: "curiosity", phonetic: "/ˌkjʊriˈɑːsəti/", levels: ["cet6", "ielts"], meaning: "n. 好奇心，求知欲" },
  { word: "satisfy", phonetic: "/ˈsætɪsfaɪ/", levels: ["cet4"], meaning: "v. 满足，使满意" },
  { word: "comprehend", phonetic: "/ˌkɑːmprɪˈhend/", levels: ["cet6", "ielts", "nawl"], meaning: "v. 理解，领会" },
  { word: "progress", phonetic: "/ˈprɑːɡres/", levels: ["cet4"], meaning: "n. 进展，进步" },
  { word: "branch", phonetic: "/bræntʃ/", levels: ["cet4"], meaning: "n. 分支，部门" },
  { word: "converge", phonetic: "/kənˈvɜːrdʒ/", levels: ["ielts", "nawl"], meaning: "v. 汇聚，收敛，趋同" },
  { word: "force", phonetic: "/fɔːrs/", levels: ["cet4"], meaning: "n. 力量，驱动力" },
  { word: "grant", phonetic: "/ɡrænt/", levels: ["cet6", "nawl"], meaning: "v. 赋予，授予" },
  { word: "species", phonetic: "/ˈspiːʃiːz/", levels: ["cet4", "cet6"], meaning: "n. 物种" },
  { word: "trilobite", phonetic: "/ˈtraɪləbaɪt/", levels: ["nawl"], meaning: "n. 三叶虫" },

  // ---- Common AI / Tech Words for Custom Imports ----
  { word: "alignment", phonetic: "/əˈlaɪnmənt/", levels: ["nawl", "ai"], meaning: "n. 对齐（AI 与人类价值观对齐）" },
  { word: "aligned", phonetic: "/əˈlaɪnd/", levels: ["ai"], meaning: "adj. 对齐的，一致的" },
  { word: "model", phonetic: "/ˈmɑːdl/", levels: ["cet4", "ai"], meaning: "n. 模型" },
  { word: "transformer", phonetic: "/trænsˈfɔːrmər/", levels: ["ai"], meaning: "n. Transformer 架构；变压器" },
  { word: "inference", phonetic: "/ˈɪnfərəns/", levels: ["ielts", "nawl", "ai"], meaning: "n. 推理，推断" },
  { word: "latency", phonetic: "/ˈleɪtənsi/", levels: ["ai"], meaning: "n. 延迟，响应时间" },
  { word: "token", phonetic: "/ˈtoʊkən/", levels: ["ai"], meaning: "n. 词元，令牌" },
  { word: "context", phonetic: "/ˈkɑːntekst/", levels: ["cet4", "nawl", "ai"], meaning: "n. 上下文，语境" },
  { word: "benchmark", phonetic: "/ˈbentʃmɑːrk/", levels: ["nawl", "ai"], meaning: "n. 基准测试，标杆" },
  { word: "capability", phonetic: "/ˌkeɪpəˈbɪləti/", levels: ["cet6", "nawl", "ai"], meaning: "n. 能力，性能" },
  { word: "deploy", phonetic: "/dɪˈplɔɪ/", levels: ["ielts", "ai"], meaning: "v. 部署，应用" },
  { word: "frontier", phonetic: "/frʌnˈtɪr/", levels: ["cet6", "ielts", "ai"], meaning: "n. 前沿，边界" },
  { word: "breakthrough", phonetic: "/ˈbreɪkθruː/", levels: ["cet6", "ielts"], meaning: "n. 突破，重大进展" },
  { word: "simulation", phonetic: "/ˌsɪmjuˈleɪʃn/", levels: ["ielts", "nawl", "ai"], meaning: "n. 模拟，仿真" },
  { word: "autonomous", phonetic: "/ɔːˈtɑːnəməs/", levels: ["ielts", "nawl", "ai"], meaning: "adj. 自主的，自治的" },
  { word: "architecture", phonetic: "/ˈɑːrkɪtektʃər/", levels: ["cet6", "nawl", "ai"], meaning: "n. 架构，体系结构" },
  { word: "fundamental", phonetic: "/ˌfʌndəˈmentl/", levels: ["cet6", "nawl"], meaning: "adj. 根本的，基础的" },
  { word: "significant", phonetic: "/sɪɡˈnɪfɪkənt/", levels: ["cet4", "nawl"], meaning: "adj. 显著的，重大的" },
  { word: "potential", phonetic: "/pəˈtenʃl/", levels: ["cet4", "nawl"], meaning: "n. 潜力；adj. 潜在的" },
  { word: "transform", phonetic: "/trænsˈfɔːrm/", levels: ["cet4", "nawl"], meaning: "v. 改变，彻底转变" },
];

// 构建小写索引 Map
export const VOCAB_DICT = {};
for (const entry of RAW_ENTRIES) {
  const key = entry.word.toLowerCase();
  if (!VOCAB_DICT[key]) {
    VOCAB_DICT[key] = entry;
  }
}

// 常见不规则动词/名词还原
const IRREGULAR = {
  founded: "found",
  taught: "teach",
  thought: "think",
  led: "lead",
  built: "build",
  wrote: "write",
  written: "write",
  began: "begin",
  grown: "grow",
  grew: "grow",
  made: "make",
  said: "say",
  came: "come",
  took: "take",
  taken: "take",
  saw: "see",
  seen: "see",
  became: "become",
  knew: "know",
  given: "give",
  species: "species",
  chips: "chip",
  networks: "network",
  weights: "weight",
  parameters: "parameter",
  datasets: "dataset",
  repositories: "repository",
  expectations: "expectation",
  setbacks: "setback",
  institutions: "institution",
  benefits: "benefit",
  industries: "industry",
  viruses: "virus",
  weapons: "weapon",
  priorities: "priority",
  strategies: "strategy",
  categories: "category",
  pioneers: "pioneer",
  innovations: "innovation",
  revolutions: "revolution",
  systems: "system",
  policies: "policy",
  metrics: "metric",
  objectives: "objective",
  insights: "insight",
  organisms: "organism",
  forces: "force",
  capabilities: "capability",
};

/**
 * 智能查词：支持大小写忽略与常见屈折形态还原
 */
export function lookupWord(raw) {
  if (!raw) return null;
  const w = String(raw).toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, "");
  if (!w) return null;
  if (VOCAB_DICT[w]) return VOCAB_DICT[w];
  if (IRREGULAR[w] && VOCAB_DICT[IRREGULAR[w]]) return VOCAB_DICT[IRREGULAR[w]];

  // 常见词尾还原
  const candidates = [];
  if (w.endsWith("ies") && w.length > 4) candidates.push(w.slice(0, -3) + "y");
  if (w.endsWith("es") && w.length > 3) candidates.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("s") && w.length > 2) candidates.push(w.slice(0, -1));
  if (w.endsWith("ied") && w.length > 4) candidates.push(w.slice(0, -3) + "y");
  if (w.endsWith("ed") && w.length > 3) {
    candidates.push(w.slice(0, -2), w.slice(0, -1));
    if (w.length > 4 && w[w.length - 3] === w[w.length - 4]) {
      candidates.push(w.slice(0, -3));
    }
  }
  if (w.endsWith("ing") && w.length > 4) {
    candidates.push(w.slice(0, -3), w.slice(0, -3) + "e");
    if (w.length > 5 && w[w.length - 4] === w[w.length - 5]) {
      candidates.push(w.slice(0, -4));
    }
  }
  if (w.endsWith("ly") && w.length > 4) {
    candidates.push(w.slice(0, -2));
  }
  if (w.endsWith("er") && w.length > 4) candidates.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("est") && w.length > 5) candidates.push(w.slice(0, -3), w.slice(0, -2));

  for (const c of candidates) {
    if (VOCAB_DICT[c]) return VOCAB_DICT[c];
  }
  return null;
}
