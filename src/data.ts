import type { Question, Stage, World } from './types';

const q = (
  id: string,
  prompt: string,
  options: string[],
  answer: string,
  explanation: string,
  hint: string,
  topic: string,
  difficulty: 1 | 2 | 3 = 1
): Question => ({
  id, prompt, kind: 'choice', options, answer, explanation, hint, topic, difficulty
});

const tf = (
  id: string,
  prompt: string,
  answer: 'A' | 'B',
  explanation: string,
  hint: string,
  topic: string,
  difficulty: 1 | 2 | 3 = 1
): Question => ({
  id, prompt, kind: 'boolean', options: ['Đúng', 'Sai'], answer, explanation, hint, topic, difficulty
});

function buildWorld(
  id: string,
  title: string,
  subtitle: string,
  icon: string,
  accent: string,
  stages: Omit<Stage, 'unlockAfter'>[]
): World {
  return {
    id, title, subtitle, icon, accent,
    stages: stages.map((stage, index) => ({
      ...stage,
      unlockAfter: index > 0 ? stages[index - 1].id : undefined
    }))
  };
}

export const worlds: World[] = [
  buildWorld('math', 'Vương quốc Toán học', 'Giải mã quy luật, chinh phục những đỉnh cao tư duy.', '∑', '#9b8cff', [
    {
      id: 'math-01', title: 'Cánh cổng Hàm số', chapterId: 'math-ch1', chapterTitle: 'Hàm số & Đạo hàm',
      description: 'Nhận diện tính chất cơ bản và đọc hiểu đồ thị hàm số.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('m01q1', 'Đạo hàm của hàm số f(x) = x² là gì?', ['2x', 'x', 'x²', '2'], 'A', 'Áp dụng quy tắc lũy thừa: (xⁿ)′ = n·xⁿ⁻¹, do đó (x²)′ = 2x.', 'Hạ số mũ xuống làm hệ số rồi giảm số mũ đi 1.', 'Quy tắc đạo hàm'),
        q('m01q2', 'Hàm số y = 3x + 2 có hệ số góc bằng bao nhiêu?', ['2', '3', '-3', '5'], 'B', 'Với hàm bậc nhất y = ax + b, hệ số góc là a = 3.', 'So sánh với dạng y = ax + b.', 'Hàm số bậc nhất'),
        tf('m01q3', 'Nếu f′(x) > 0 trên một khoảng thì f đồng biến trên khoảng đó.', 'A', 'Theo dấu đạo hàm: đạo hàm dương trên khoảng suy ra hàm số đồng biến trên khoảng.', 'Liên hệ dấu của đạo hàm với chiều biến thiên.', 'Tính đơn điệu')
      ]
    },
    {
      id: 'math-02', title: 'Đường đua Đạo hàm', chapterId: 'math-ch1', chapterTitle: 'Hàm số & Đạo hàm',
      description: 'Vận dụng đạo hàm để xác định cực trị và khoảng biến thiên.', kind: 'challenge', difficulty: 2, rewardCoins: 35, rewardXp: 60, passRate: 60,
      questions: [
        q('m02q1', 'Đạo hàm của f(x) = x³ - 3x là:', ['3x² - 3', 'x² - 3', '3x - 3', '3x²'], 'A', 'Đạo hàm từng hạng tử: (x³)′ = 3x² và (-3x)′ = -3.', 'Lấy đạo hàm riêng từng hạng tử.', 'Quy tắc đạo hàm', 2),
        q('m02q2', 'Điểm tới hạn của f(x) = x² - 4x là nghiệm của phương trình nào?', ['x² - 4x = 0', '2x - 4 = 0', '2x + 4 = 0', 'x - 4 = 0'], 'B', 'f′(x) = 2x - 4. Cho f′(x) = 0 được x = 2.', 'Tìm đạo hàm trước, sau đó giải f′(x) = 0.', 'Cực trị', 2),
        tf('m02q3', 'Nếu đạo hàm đổi dấu từ dương sang âm khi đi qua x₀ thì x₀ là điểm cực đại địa phương.', 'A', 'Hàm số tăng trước x₀ và giảm sau x₀, vì vậy x₀ là điểm cực đại địa phương.', 'Xét chiều biến thiên hai phía của x₀.', 'Cực trị', 2)
      ]
    },
    {
      id: 'math-03', title: 'Thung lũng Nguyên hàm', chapterId: 'math-ch2', chapterTitle: 'Nguyên hàm & Tích phân',
      description: 'Nhận biết nguyên hàm và các công thức tích phân cơ bản.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('m03q1', 'Một nguyên hàm của 2x là:', ['x² + C', '2x² + C', 'x + C', '2 + C'], 'A', 'Vì (x² + C)′ = 2x nên F(x) = x² + C là họ nguyên hàm.', 'Tìm hàm có đạo hàm bằng 2x.', 'Nguyên hàm'),
        q('m03q2', 'Giá trị của tích phân ∫₀¹ 2x dx là:', ['0', '1', '2', '4'], 'B', 'Nguyên hàm là x². Thay cận: 1² - 0² = 1.', 'Dùng nguyên hàm x² rồi thay cận trên và dưới.', 'Tích phân xác định', 2),
        tf('m03q3', 'Hai nguyên hàm của cùng một hàm số trên một khoảng chỉ khác nhau một hằng số.', 'A', 'Trên một khoảng, các nguyên hàm của cùng hàm số sai khác nhau một hằng số.', 'Nhớ vai trò của hằng số C.', 'Họ nguyên hàm')
      ]
    },
    {
      id: 'math-04', title: 'Cầu vượt Tích phân', chapterId: 'math-ch2', chapterTitle: 'Nguyên hàm & Tích phân',
      description: 'Tính diện tích hình phẳng đơn giản bằng tích phân.', kind: 'puzzle', difficulty: 2, rewardCoins: 35, rewardXp: 65, passRate: 60,
      questions: [
        q('m04q1', 'Diện tích dưới đồ thị y = x trên đoạn [0; 2] bằng:', ['1', '2', '3', '4'], 'B', 'Diện tích = ∫₀² x dx = [x²/2]₀² = 2.', 'Tính tích phân của x từ 0 đến 2.', 'Ứng dụng tích phân', 2),
        q('m04q2', 'Nếu F′(x) = f(x), thì ∫ₐᵇ f(x)dx bằng:', ['F(a) - F(b)', 'F(b) - F(a)', 'F(a) + F(b)', 'F′(b) - F′(a)'], 'B', 'Theo công thức Newton–Leibniz: ∫ₐᵇ f(x)dx = F(b) - F(a).', 'Cận trên trước, cận dưới sau.', 'Tích phân xác định', 2),
        tf('m04q3', 'Nếu f(x) không âm trên [a;b], tích phân xác định của f trên đoạn đó không âm.', 'A', 'Diện tích có dấu dưới đồ thị không âm khi hàm số không âm trên toàn đoạn.', 'Xét dấu của hàm dưới dấu tích phân.', 'Ứng dụng tích phân', 2)
      ]
    },
    {
      id: 'math-05', title: 'Pháo đài Xác suất', chapterId: 'math-ch3', chapterTitle: 'Xác suất',
      description: 'Vận dụng quy tắc cộng, nhân và xác suất biến cố.', kind: 'normal', difficulty: 1, rewardCoins: 30, rewardXp: 50, passRate: 60,
      questions: [
        q('m05q1', 'Một đồng xu cân đối được tung một lần. Xác suất xuất hiện mặt ngửa là:', ['0', '1/4', '1/2', '1'], 'C', 'Hai kết quả đồng khả năng, chỉ một kết quả là mặt ngửa nên xác suất bằng 1/2.', 'Có hai khả năng đồng khả năng.', 'Xác suất cổ điển'),
        q('m05q2', 'Nếu A và B xung khắc thì P(A ∪ B) bằng:', ['P(A)P(B)', 'P(A) + P(B)', 'P(A) - P(B)', '1 - P(A)'], 'B', 'Vì A ∩ B = ∅ nên P(A ∪ B) = P(A) + P(B).', 'Hai biến cố không thể cùng xảy ra.', 'Biến cố xung khắc', 2),
        tf('m05q3', 'Xác suất của một biến cố luôn nằm trong đoạn từ 0 đến 1.', 'A', 'P(A) = 0 ứng với biến cố không thể; P(A) = 1 ứng với biến cố chắc chắn.', 'Xét hai trường hợp biên: không thể và chắc chắn.', 'Khái niệm xác suất')
      ]
    },
    {
      id: 'math-boss', title: 'Boss: Thủ lĩnh Tri Thức', chapterId: 'math-ch3', chapterTitle: 'Thử thách tổng hợp',
      description: 'Bài kiểm tra tổng hợp ba vùng kiến thức. Cần đạt ít nhất 60% để mở cổng tiếp theo.', kind: 'boss', difficulty: 3, rewardCoins: 100, rewardXp: 150, passRate: 60,
      questions: [
        q('mbq1', 'Đạo hàm của f(x) = 5x⁴ là:', ['20x³', '5x³', '20x⁴', 'x⁵'], 'A', 'Áp dụng quy tắc lũy thừa: (5x⁴)′ = 20x³.', 'Dùng công thức (axⁿ)′ = anxⁿ⁻¹.', 'Đạo hàm', 3),
        q('mbq2', 'Giá trị ∫₀² 3 dx bằng:', ['3', '5', '6', '9'], 'C', 'Hàm hằng 3 có nguyên hàm 3x. Tính 3·2 - 3·0 = 6.', 'Tích phân hàm hằng bằng hằng số nhân độ dài đoạn.', 'Tích phân', 2),
        q('mbq3', 'Một hộp có 3 bi đỏ và 1 bi xanh. Lấy ngẫu nhiên 1 bi. Xác suất lấy được bi xanh là:', ['1/4', '1/3', '3/4', '1/2'], 'A', 'Có 4 viên bi đồng khả năng và 1 viên xanh nên xác suất là 1/4.', 'Số kết quả thuận lợi chia tổng số kết quả.', 'Xác suất', 2),
        tf('mbq4', 'Hàm số có đạo hàm âm trên một khoảng thì nghịch biến trên khoảng đó.', 'A', 'Đạo hàm âm trên khoảng suy ra hàm số nghịch biến trên khoảng.', 'Nhớ quy tắc dấu đạo hàm.', 'Tính đơn điệu', 3),
        q('mbq5', 'Nếu P(A) = 0,3 thì xác suất biến cố đối của A là:', ['0,3', '0,7', '1,3', '0'], 'B', 'P(Ā) = 1 - P(A) = 1 - 0,3 = 0,7.', 'Tổng xác suất biến cố và biến cố đối bằng 1.', 'Biến cố đối', 2)
      ]
    }
  ]),
  buildWorld('physics', 'Lục địa Vật lý', 'Khám phá những quy luật vận hành của tự nhiên.', 'ϟ', '#58c5d8', [
    {
      id: 'phy-01', title: 'Trạm Năng lượng Nhiệt', chapterId: 'phy-ch1', chapterTitle: 'Nhiệt học',
      description: 'Phân biệt nhiệt lượng, nội năng và các hình thức truyền nhiệt.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('p01q1', 'Đơn vị SI của nhiệt lượng là:', ['Kelvin (K)', 'Joule (J)', 'Watt (W)', 'Newton (N)'], 'B', 'Nhiệt lượng là năng lượng truyền do chênh lệch nhiệt độ, đơn vị SI là joule.', 'Nhiệt lượng có cùng đơn vị với năng lượng.', 'Nhiệt lượng'),
        q('p01q2', 'Nhiệt độ 27°C tương ứng gần bằng bao nhiêu Kelvin?', ['246 K', '273 K', '300 K', '310 K'], 'C', 'T(K) = t(°C) + 273,15 nên 27°C ≈ 300 K.', 'Cộng khoảng 273 vào nhiệt độ Celsius.', 'Nhiệt độ'),
        tf('p01q3', 'Trong quá trình dẫn nhiệt, vật chất không nhất thiết chuyển động thành dòng từ nơi này sang nơi khác.', 'A', 'Dẫn nhiệt truyền năng lượng qua tương tác vi mô, không đòi hỏi dòng chuyển động khối của vật chất.', 'Phân biệt dẫn nhiệt với đối lưu.', 'Truyền nhiệt')
      ]
    },
    {
      id: 'phy-02', title: 'Thử thách Cân bằng Nhiệt', chapterId: 'phy-ch1', chapterTitle: 'Nhiệt học',
      description: 'Tính nhiệt lượng và vận dụng nguyên lý cân bằng nhiệt.', kind: 'challenge', difficulty: 2, rewardCoins: 35, rewardXp: 60, passRate: 60,
      questions: [
        q('p02q1', 'Công thức tính nhiệt lượng khi vật thu nhiệt làm nhiệt độ thay đổi là:', ['Q = mcΔt', 'Q = mv', 'Q = pV', 'Q = UI'], 'A', 'Q = mcΔt, trong đó m là khối lượng, c là nhiệt dung riêng và Δt là độ biến thiên nhiệt độ.', 'Nhớ ba đại lượng: khối lượng, nhiệt dung riêng, độ tăng nhiệt độ.', 'Nhiệt lượng', 2),
        q('p02q2', 'Một vật có m = 2 kg, c = 500 J/(kg.K), tăng 2 K. Nhiệt lượng thu vào là:', ['500 J', '1.000 J', '2.000 J', '4.000 J'], 'C', 'Q = mcΔt = 2 × 500 × 2 = 2.000 J.', 'Thay đủ ba giá trị vào Q = mcΔt.', 'Bài toán nhiệt lượng', 2),
        tf('p02q3', 'Ở trạng thái cân bằng nhiệt, các vật tiếp xúc có cùng nhiệt độ.', 'A', 'Cân bằng nhiệt đạt được khi không còn sự truyền nhiệt ròng do chênh lệch nhiệt độ.', 'Điều kiện cân bằng nhiệt là gì?', 'Cân bằng nhiệt', 2)
      ]
    },
    {
      id: 'phy-03', title: 'Thung lũng Khí Lý tưởng', chapterId: 'phy-ch2', chapterTitle: 'Chất khí',
      description: 'Nhận biết các thông số trạng thái và định luật chất khí.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('p03q1', 'Phương trình trạng thái của một lượng khí lý tưởng xác định là:', ['pV/T = hằng số', 'pT/V = hằng số', 'pV·T = hằng số', 'p + V = T'], 'A', 'Với lượng khí xác định, pV/T = hằng số (hay pV = nRT).', 'Liên hệ đồng thời áp suất, thể tích và nhiệt độ tuyệt đối.', 'Phương trình trạng thái'),
        q('p03q2', 'Trong quá trình đẳng nhiệt của một lượng khí xác định, đại lượng nào không đổi?', ['Áp suất', 'Thể tích', 'Nhiệt độ tuyệt đối', 'Khối lượng riêng'], 'C', 'Đẳng nhiệt nghĩa là nhiệt độ tuyệt đối T không đổi.', 'Tiền tố “đẳng” chỉ đại lượng được giữ không đổi.', 'Quá trình đẳng nhiệt'),
        tf('p03q3', 'Nhiệt độ trong phương trình trạng thái khí lý tưởng phải tính theo Kelvin.', 'A', 'Các định luật khí sử dụng nhiệt độ tuyệt đối, tức Kelvin.', 'Không thay trực tiếp độ Celsius vào công thức.', 'Nhiệt độ tuyệt đối')
      ]
    },
    {
      id: 'phy-04', title: 'Mê cung Áp suất', chapterId: 'phy-ch2', chapterTitle: 'Chất khí',
      description: 'Giải bài toán biến đổi trạng thái của khí.', kind: 'puzzle', difficulty: 2, rewardCoins: 35, rewardXp: 65, passRate: 60,
      questions: [
        q('p04q1', 'Một lượng khí ở nhiệt độ không đổi có áp suất tăng gấp đôi. Thể tích sẽ:', ['Tăng gấp đôi', 'Giảm còn một nửa', 'Không đổi', 'Tăng gấp bốn'], 'B', 'Theo định luật Boyle, pV = hằng số khi nhiệt độ không đổi; áp suất tăng gấp đôi thì thể tích giảm một nửa.', 'Áp suất và thể tích tỉ lệ nghịch trong quá trình đẳng nhiệt.', 'Định luật Boyle', 2),
        q('p04q2', 'Áp suất khí trong mô hình động học phân tử liên quan trực tiếp đến:', ['Va chạm của phân tử với thành bình', 'Màu sắc của bình', 'Khối lượng của thành bình', 'Hình dạng phân tử đơn lẻ'], 'A', 'Áp suất được tạo bởi sự truyền động lượng khi các phân tử khí va chạm với thành bình.', 'Hãy hình dung các phân tử chuyển động hỗn loạn và va vào thành bình.', 'Động học phân tử', 2),
        tf('p04q3', 'Ở cùng nhiệt độ, động năng tịnh tiến trung bình của các phân tử khí lý tưởng cùng loại khí là như nhau.', 'A', 'Động năng tịnh tiến trung bình chỉ phụ thuộc nhiệt độ tuyệt đối: trung bình bằng 3kT/2.', 'Đại lượng này phụ thuộc vào nhiệt độ.', 'Động năng phân tử', 2)
      ]
    },
    {
      id: 'phy-05', title: 'Pháo đài Từ trường', chapterId: 'phy-ch3', chapterTitle: 'Từ trường',
      description: 'Nhận biết từ trường, lực từ và cảm ứng từ.', kind: 'normal', difficulty: 1, rewardCoins: 30, rewardXp: 50, passRate: 60,
      questions: [
        q('p05q1', 'Đơn vị SI của cảm ứng từ B là:', ['Tesla (T)', 'Weber (Wb)', 'Ampere (A)', 'Volt (V)'], 'A', 'Cảm ứng từ có đơn vị SI là tesla (T).', 'Phân biệt đơn vị của cảm ứng từ và từ thông.', 'Cảm ứng từ'),
        q('p05q2', 'Lực từ tác dụng lên đoạn dây dẫn mang dòng điện trong từ trường đều có độ lớn:', ['F = BIl sin α', 'F = mg', 'F = qU', 'F = IR'], 'A', 'Độ lớn lực từ lên đoạn dây dẫn: F = BIl sin α, với α là góc giữa dây dẫn và vectơ B.', 'Công thức có B, I, chiều dài dây và sin góc.', 'Lực từ', 2),
        tf('p05q3', 'Đường sức từ là những đường cong khép kín.', 'A', 'Đường sức từ không có điểm đầu, điểm cuối; chúng tạo thành các đường khép kín.', 'So sánh với đường sức điện tĩnh.', 'Đường sức từ')
      ]
    },
    {
      id: 'phy-boss', title: 'Boss: Người Gác Quy Luật', chapterId: 'phy-ch3', chapterTitle: 'Thử thách tổng hợp',
      description: 'Kết hợp nhiệt học, chất khí và từ trường trong một trận đấu tổng hợp.', kind: 'boss', difficulty: 3, rewardCoins: 100, rewardXp: 150, passRate: 60,
      questions: [
        q('pbq1', 'Một vật 1 kg có nhiệt dung riêng 400 J/(kg.K), tăng nhiệt độ 5 K. Nhiệt lượng cần là:', ['400 J', '1.000 J', '2.000 J', '4.000 J'], 'C', 'Q = mcΔt = 1 × 400 × 5 = 2.000 J.', 'Áp dụng Q = mcΔt.', 'Nhiệt lượng', 2),
        q('pbq2', 'Trong quá trình đẳng tích của một lượng khí xác định, tỉ số nào không đổi?', ['p/T', 'pV', 'V/T', 'pT'], 'A', 'Khi V không đổi, từ pV/T = hằng số suy ra p/T = hằng số.', 'Giữ thể tích không đổi trong phương trình trạng thái.', 'Quá trình đẳng tích', 3),
        q('pbq3', 'Một dây dẫn dài 0,2 m vuông góc từ trường B = 0,5 T, có dòng điện 2 A. Lực từ có độ lớn:', ['0,05 N', '0,1 N', '0,2 N', '0,5 N'], 'C', 'F = BIl = 0,5 × 2 × 0,2 = 0,2 N. Lưu ý các lựa chọn: 0,2 N tương ứng đáp án C.', 'Vì dây vuông góc B nên sin 90° = 1.', 'Lực từ', 3),
        tf('pbq4', 'Ở quá trình đẳng nhiệt, tích pV của một lượng khí lý tưởng xác định là không đổi.', 'A', 'Đây là nội dung định luật Boyle cho một lượng khí xác định ở nhiệt độ không đổi.', 'Nhớ định luật Boyle.', 'Định luật Boyle', 2),
        q('pbq5', 'Nhiệt độ 0°C gần bằng:', ['0 K', '100 K', '273 K', '373 K'], 'C', '0°C tương ứng 273,15 K, thường làm tròn 273 K.', 'Cộng 273,15 vào nhiệt độ Celsius.', 'Nhiệt độ', 2)
      ]
    }
  ]),
  buildWorld('chemistry', 'Đế chế Hóa học', 'Kết nối cấu trúc, phản ứng và biến hóa của vật chất.', '⚗', '#e6ad62', [
    {
      id: 'chem-01', title: 'Cổng thành Ester', chapterId: 'chem-ch1', chapterTitle: 'Ester & Lipid',
      description: 'Nhận biết nhóm chức ester và phản ứng thủy phân cơ bản.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('c01q1', 'Nhóm chức đặc trưng của ester đơn chức là:', ['-COOH', '-COO-', '-OH', '-CHO'], 'B', 'Ester có nhóm chức -COO- liên kết giữa gốc hydrocarbon và gốc acyl.', 'Phân biệt ester với carboxylic acid.', 'Cấu tạo ester'),
        q('c01q2', 'Ester đơn giản CH₃COOC₂H₅ có tên thường là:', ['Ethyl acetate', 'Methyl acetate', 'Ethyl formate', 'Methyl propionate'], 'A', 'CH₃COOC₂H₅ là ethyl acetate (ethyl ethanoate).', 'Tên gốc alcohol là ethyl, gốc acid là acetate.', 'Danh pháp ester'),
        tf('c01q3', 'Chất béo là triester của glycerol với các acid béo.', 'A', 'Chất béo là triacylglycerol, tạo bởi glycerol và ba gốc acid béo.', 'Nhớ cấu trúc gồm glycerol và ba gốc acid béo.', 'Lipid')
      ]
    },
    {
      id: 'chem-02', title: 'Thử thách Xà phòng hóa', chapterId: 'chem-ch1', chapterTitle: 'Ester & Lipid',
      description: 'Vận dụng phản ứng thủy phân ester trong môi trường kiềm.', kind: 'challenge', difficulty: 2, rewardCoins: 35, rewardXp: 60, passRate: 60,
      questions: [
        q('c02q1', 'Sản phẩm của phản ứng xà phòng hóa chất béo bằng NaOH là:', ['Glycerol và muối sodium của acid béo', 'Ethanol và CO₂', 'Glucose và fructose', 'Aldehyde và nước'], 'A', 'Thủy phân chất béo trong môi trường kiềm tạo glycerol và muối sodium của các acid béo.', 'Xà phòng chính là muối của acid béo.', 'Xà phòng hóa', 2),
        q('c02q2', 'Thủy phân ethyl acetate trong môi trường acid tạo ra:', ['Methanol và acetic acid', 'Ethanol và acetic acid', 'Ethanol và formic acid', 'Ethene và nước'], 'B', 'CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH (xúc tác acid).', 'Tách phần alcohol và phần acid từ ester.', 'Thủy phân ester', 2),
        tf('c02q3', 'Phản ứng xà phòng hóa ester trong môi trường kiềm thường được xem là phản ứng một chiều.', 'A', 'Sản phẩm carboxylate được tạo thành làm phản ứng được thúc đẩy theo chiều thủy phân.', 'Xét vai trò của muối carboxylate trong môi trường kiềm.', 'Xà phòng hóa', 2)
      ]
    },
    {
      id: 'chem-03', title: 'Vườn Carbohydrate', chapterId: 'chem-ch2', chapterTitle: 'Carbohydrate',
      description: 'Phân biệt glucose, fructose và các tính chất đặc trưng.', kind: 'normal', difficulty: 1, rewardCoins: 25, rewardXp: 45, passRate: 60,
      questions: [
        q('c03q1', 'Công thức phân tử của glucose là:', ['C₆H₁₂O₆', 'C₁₂H₂₂O₁₁', 'C₆H₁₀O₅', 'C₂H₆O'], 'A', 'Glucose là monosaccharide có công thức phân tử C₆H₁₂O₆.', 'Glucose là một hexose.', 'Glucose'),
        q('c03q2', 'Chất nào sau đây là disaccharide?', ['Glucose', 'Fructose', 'Sucrose', 'Ribose'], 'C', 'Sucrose (saccharose) được tạo từ glucose và fructose, thuộc disaccharide.', 'Xét số đơn vị monosaccharide tạo nên phân tử.', 'Đường đôi'),
        tf('c03q3', 'Glucose có thể tham gia phản ứng tráng bạc.', 'A', 'Glucose có dạng mạch hở chứa nhóm aldehyde nên có tính khử và phản ứng tráng bạc.', 'Liên hệ nhóm chức aldehyde trong dạng mạch hở.', 'Tính chất glucose')
      ]
    },
    {
      id: 'chem-04', title: 'Mê cung Đường đôi', chapterId: 'chem-ch2', chapterTitle: 'Carbohydrate',
      description: 'Liên hệ cấu tạo carbohydrate với phản ứng thủy phân và nhận biết.', kind: 'puzzle', difficulty: 2, rewardCoins: 35, rewardXp: 65, passRate: 60,
      questions: [
        q('c04q1', 'Thủy phân hoàn toàn sucrose thu được:', ['Hai phân tử glucose', 'Glucose và fructose', 'Hai phân tử fructose', 'Glucose và galactose'], 'B', 'Sucrose thủy phân tạo glucose và fructose.', 'Nhớ hai monosaccharide cấu tạo nên sucrose.', 'Sucrose', 2),
        q('c04q2', 'Tinh bột và cellulose đều được cấu tạo từ các mắt xích:', ['α-glucose', 'β-glucose', 'Glucose', 'Fructose'], 'C', 'Cả tinh bột và cellulose đều là polysaccharide tạo bởi các đơn vị glucose; khác nhau về kiểu liên kết và cấu hình.', 'Câu hỏi hỏi loại monosaccharide chung, không hỏi dạng liên kết.', 'Polysaccharide', 2),
        tf('c04q3', 'Cellulose là thành phần cấu trúc quan trọng của thành tế bào thực vật.', 'A', 'Cellulose tạo nên độ bền cơ học cho thành tế bào thực vật.', 'Liên hệ vai trò cấu trúc của cellulose.', 'Cellulose')
      ]
    },
    {
      id: 'chem-05', title: 'Pháo đài Polymer', chapterId: 'chem-ch3', chapterTitle: 'Polymer & Vật liệu',
      description: 'Nhận diện polymer, monomer và phản ứng trùng hợp.', kind: 'normal', difficulty: 1, rewardCoins: 30, rewardXp: 50, passRate: 60,
      questions: [
        q('c05q1', 'Polyethylene (PE) được tạo thành chủ yếu từ monomer nào?', ['Ethylene (CH₂=CH₂)', 'Propylene (CH₂=CH–CH₃)', 'Vinyl chloride', 'Styrene'], 'A', 'PE là sản phẩm trùng hợp ethylene, tạo mắt xích -CH₂-CH₂-.', 'Tên polymer thường gợi ý monomer tương ứng.', 'Polyethylene'),
        q('c05q2', 'Polymer có đặc điểm cấu tạo nào?', ['Phân tử khối nhỏ và cố định', 'Gồm nhiều mắt xích lặp lại', 'Luôn tan tốt trong nước', 'Chỉ có nguồn gốc tự nhiên'], 'B', 'Polymer là hợp chất có phân tử khối rất lớn, gồm nhiều đơn vị cấu trúc lặp lại.', 'Tập trung vào khái niệm mắt xích lặp lại.', 'Khái niệm polymer'),
        tf('c05q3', 'PVC được điều chế bằng phản ứng trùng hợp vinyl chloride.', 'A', 'Monomer CH₂=CHCl trùng hợp tạo poly(vinyl chloride), viết tắt PVC.', 'Nhận diện monomer vinyl chloride.', 'PVC')
      ]
    },
    {
      id: 'chem-boss', title: 'Boss: Nhà Giả Kim Tối Cao', chapterId: 'chem-ch3', chapterTitle: 'Thử thách tổng hợp',
      description: 'Kiểm tra khả năng kết nối ester, carbohydrate và polymer.', kind: 'boss', difficulty: 3, rewardCoins: 100, rewardXp: 150, passRate: 60,
      questions: [
        q('cbq1', 'Để xà phòng hóa 1 mol tristearin cần tối thiểu bao nhiêu mol NaOH?', ['1 mol', '2 mol', '3 mol', '4 mol'], 'C', 'Tristearin có ba liên kết ester nên cần 3 mol NaOH cho 1 mol tristearin.', 'Mỗi liên kết ester cần một mol kiềm trong phản ứng xà phòng hóa.', 'Xà phòng hóa', 3),
        q('cbq2', 'Chất nào sau đây không phải monosaccharide?', ['Glucose', 'Fructose', 'Sucrose', 'Galactose'], 'C', 'Sucrose là disaccharide; glucose, fructose và galactose là monosaccharide.', 'Đường đôi được tạo từ hai đơn vị đường đơn.', 'Carbohydrate', 2),
        q('cbq3', 'Monomer tạo nên PVC là:', ['CH₂=CH₂', 'CH₂=CHCl', 'CH₂=CH–CH₃', 'C₆H₅CH=CH₂'], 'B', 'Vinyl chloride CH₂=CHCl trùng hợp tạo poly(vinyl chloride).', 'PVC là poly(vinyl chloride).', 'Polymer', 2),
        tf('cbq4', 'Glucose có thể tồn tại ở dạng mạch vòng trong dung dịch.', 'A', 'Trong dung dịch, glucose chủ yếu tồn tại ở dạng mạch vòng, cân bằng với một lượng nhỏ dạng mạch hở.', 'Nhớ sự cân bằng giữa dạng mạch vòng và mạch hở.', 'Glucose', 2),
        q('cbq5', 'Phản ứng tạo polymer từ nhiều monomer nhỏ có liên kết bội thường được gọi là:', ['Thủy phân', 'Trùng hợp', 'Ester hóa', 'Xà phòng hóa'], 'B', 'Trùng hợp cộng các monomer có liên kết bội để tạo polymer.', 'Liên hệ monomer có nối đôi C=C.', 'Phản ứng polymer hóa', 2)
      ]
    }
  ])
];

export const allStages = worlds.flatMap(world => world.stages);
export const allQuestions = allStages.flatMap(stage => stage.questions);
export const questionById = new Map(allQuestions.map(question => [question.id, question]));
export const stageById = new Map(allStages.map(stage => [stage.id, stage]));
export const worldById = new Map(worlds.map(world => [world.id, world]));

export const shopItems = [
  { id: 'traveler-cloak', name: 'Áo choàng lữ hành', description: 'Trang phục khởi đầu dành cho nhà thám hiểm.', icon: '🧥', price: 0 },
  { id: 'star-crown', name: 'Vương miện tinh tú', description: 'Một món trang trí dành cho người chinh phục tri thức.', icon: '👑', price: 90 },
  { id: 'crystal-staff', name: 'Trượng pha lê', description: 'Phụ kiện phát sáng của học giả.', icon: '🔮', price: 130 },
  { id: 'fox-companion', name: 'Bạn đồng hành cáo', description: 'Một người bạn nhỏ trên hành trình.', icon: '🦊', price: 160 },
  { id: 'gold-frame', name: 'Khung hồ sơ hoàng kim', description: 'Khung trang trí cho hồ sơ cá nhân.', icon: '🏅', price: 110 }
];
