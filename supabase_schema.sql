-- =====================================================================
-- HỆ THỐNG QUẢN LÝ TIN HỌC & CÔNG NGHỆ TIỂU HỌC (EDU-IT PRIMARY)
-- SƠ ĐỒ THIẾT KẾ CƠ SỞ DỮ LIỆU CHUẨN POSTGRESQL (SUPABASE)
-- =====================================================================

-- =====================================================================
-- BƯỚC 0: DỌN DẸP SẠCH CƠ SỞ DỮ LIỆU CŨ (DROP TABLES)
-- Hãy bỏ comment (xóa dấu -- ở đầu) các dòng dưới đây nếu bạn muốn xóa sạch cấu trúc cũ để khởi tạo mới hoàn toàn:
-- =====================================================================
-- DROP TABLE IF EXISTS user_accounts CASCADE;
-- DROP TABLE IF EXISTS class_videos CASCADE;
-- DROP TABLE IF EXISTS class_photos CASCADE;
-- DROP TABLE IF EXISTS parent_messages CASCADE;
-- DROP TABLE IF EXISTS assessments CASCADE;
-- DROP TABLE IF EXISTS resources CASCADE;
-- DROP TABLE IF EXISTS assignments CASCADE;
-- DROP TABLE IF EXISTS schedules CASCADE;
-- DROP TABLE IF EXISTS students CASCADE;
-- DROP TABLE IF EXISTS classes CASCADE;

-- 1. BẢNG KHÓI LỚP HỌC (classes)
CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    students_count INT DEFAULT 0,
    room VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. BẢNG HỌC SINH & SẮP XẾP SƠ ĐỒ MÁY (students)
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    seat VARCHAR(50) NOT NULL,
    row INT NOT NULL,
    col INT NOT NULL,
    status VARCHAR(50) DEFAULT 'good',
    stars INT DEFAULT 0,
    class_id INT REFERENCES classes(id) ON DELETE SET NULL,
    pc_status VARCHAR(50) DEFAULT 'good',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. BẢNG LỊCH THI ĐẤU & THỜI KHÓA BIỂU PHÒNG MÁY (schedules)
CREATE TABLE IF NOT EXISTS schedules (
    id SERIAL PRIMARY KEY,
    class_id INT REFERENCES classes(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('lesson', 'exam')),
    title VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    time VARCHAR(100) NOT NULL,
    room VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. BẢNG BÀI TẬP & TRẮC NGHIỆM ONLINE (assignments)
CREATE TABLE IF NOT EXISTS assignments (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('homework', 'quiz')),
    due VARCHAR(100) NOT NULL,
    max_points INT DEFAULT 10,
    done BOOLEAN DEFAULT FALSE,
    score NUMERIC(4,2) DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 5. BẢNG THƯ VIỆN HỌC LIỆU SỐ TRUNG TÂM (resources)
CREATE TABLE IF NOT EXISTS resources (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL CHECK (type IN ('video', 'document', 'game')),
    title VARCHAR(255) NOT NULL,
    url TEXT,
    downloads INT DEFAULT 0,
    is_new BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 6. BẢNG SỔ LIÊN LẠC & ĐÁNH GIÁ ĐỊNH KỲ (assessments)
CREATE TABLE IF NOT EXISTS assessments (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    term VARCHAR(50) NOT NULL,
    score NUMERIC(4,2) NOT NULL,
    comment TEXT NOT NULL,
    parent_signed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 7. BẢNG HỘP THƯ LIÊN LẠC PHẢN HỒI (parent_messages)
CREATE TABLE IF NOT EXISTS parent_messages (
    id SERIAL PRIMARY KEY,
    parent_name VARCHAR(150) NOT NULL,
    date VARCHAR(100) NOT NULL,
    msg TEXT NOT NULL,
    student_name VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 8. BẢNG ALBUM ẢNH HOẠT ĐỘNG VUI (class_photos)
CREATE TABLE IF NOT EXISTS class_photos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(150) NOT NULL,
    url TEXT NOT NULL,
    likes INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 9. BẢNG VIDEO KHOẢNH KHẮC TIẾT HỌC (class_videos)
CREATE TABLE IF NOT EXISTS class_videos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(150) NOT NULL,
    duration VARCHAR(50) NOT NULL,
    views INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 10. BẢNG QUẢN LÝ TÀI KHOẢN PHÂN QUYỀN (user_accounts)
CREATE TABLE IF NOT EXISTS user_accounts (
    username VARCHAR(100) PRIMARY KEY,
    role VARCHAR(50) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    student_id INT,
    target_class_id INT,
    avatar_seed VARCHAR(100) DEFAULT 'teacher',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- =====================================================================
-- BƯỚC KHÓA/MỞ KHÓA BẢO MẬT (BYPASS ROW LEVEL SECURITY)
-- Đảm bảo ứng dụng khách có thể đọc/ghi dữ liệu trực tiếp không bị chặn bởi chính sách mặc định của Supabase
-- =====================================================================
ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE students DISABLE ROW LEVEL SECURITY;
ALTER TABLE schedules DISABLE ROW LEVEL SECURITY;
ALTER TABLE assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE resources DISABLE ROW LEVEL SECURITY;
ALTER TABLE assessments DISABLE ROW LEVEL SECURITY;
ALTER TABLE parent_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE class_photos DISABLE ROW LEVEL SECURITY;
ALTER TABLE class_videos DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_accounts DISABLE ROW LEVEL SECURITY;


-- =====================================================================
-- CHÈN DỮ LIỆU MẪU BAN ĐẦU (SEED DATA)
-- =====================================================================

-- Seed: Lớp học
INSERT INTO classes (id, name, students_count, room) VALUES
(1, 'Khối 4 - Lớp 4A', 12, 'Phòng máy 1'),
(2, 'Khối 5 - Lớp 5B', 15, 'Phòng máy 2')
ON CONFLICT (id) DO NOTHING;

-- Seed: Học sinh (gán phòng máy 1, lớp 4A)
INSERT INTO students (id, name, code, seat, row, col, status, stars, class_id, pc_status) VALUES
(101, 'Lê Minh Quân', 'HS4A01', 'Máy-01', 1, 1, 'good', 15, 1, 'good'),
(102, 'Trần Mai Chi', 'HS4A02', 'Máy-02', 1, 2, 'good', 12, 1, 'good'),
(103, 'Nguyễn Đức Anh', 'HS4A03', 'Máy-03', 1, 3, 'good', 18, 1, 'broken'),
(104, 'Phạm Bảo Nam', 'HS4A04', 'Máy-04', 1, 4, 'good', 9,  1, 'good'),
(105, 'Hoàng Khánh Vy', 'HS4A05', 'Máy-05', 2, 1, 'good', 20, 1, 'good'),
(106, 'Vũ Gia Bảo', 'HS4A06', 'Máy-06', 2, 2, 'good', 14, 1, 'good'),
(107, 'Đỗ Hải Yến', 'HS4A07', 'Máy-07', 2, 3, 'good', 11, 1, 'good'),
(108, 'Phan Đăng Khoa', 'HS4A08', 'Máy-08', 2, 4, 'good', 16, 1, 'good'),
(109, 'Bùi Thanh Trúc', 'HS4A09', 'Máy-09', 3, 1, 'good', 13, 1, 'good'),
(110, 'Lê Nhật Minh', 'HS4A10', 'Máy-10', 3, 2, 'good', 17, 1, 'good'),
(111, 'Phùng Mỹ Tâm', 'HS4A11', 'Máy-11', 3, 3, 'good', 10, 1, 'good'),
(112, 'Trịnh Gia Huy', 'HS4A12', 'Máy-12', 3, 4, 'good', 8,  1, 'good')
ON CONFLICT (id) DO NOTHING;

-- Seed: Kế hoạch & Thời khóa biểu dạy học
INSERT INTO schedules (id, class_id, type, title, date, time, room) VALUES
(1, 1, 'lesson', 'Thực hành: Khám phá thế giới Logo thông minh', 'Thứ Hai hàng tuần', '08:00 - 09:30', 'Phòng máy 1'),
(2, 1, 'exam', 'Kiểm tra định kỳ: Thực hành Scratch vẽ hình học', '24/06/2026', '14:00 - 14:45', 'Phòng máy 1')
ON CONFLICT (id) DO NOTHING;

-- Seed: Bài tập rèn luyện học viên
INSERT INTO assignments (id, title, type, due, max_points, done) VALUES
(1, 'Luyện gõ mười ngón cơ bản tại nhà', 'homework', 'Trong tuần này', 10, FALSE),
(2, 'Trắc nghiệm: An toàn thông tin trên mạng Internet', 'quiz', 'Trước ngày 25/06', 10, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Seed: Thư viện Học liệu số
INSERT INTO resources (id, type, title, url, downloads, is_new) VALUES
(1, 'video', 'Video thiết kế Scratch: Lập trình game mê cung rượt đuổi', 'https://www.youtube.com/watch?v=mock', 420, FALSE),
(2, 'document', 'Giáo trình Tin học thực hành lớp 4 - Học kỳ II chuẩn', 'https://drive.google.com/mock-file', 350, FALSE),
(3, 'video', 'Hướng dẫn gõ phím mười ngón cơ bản cùng chú rùa vui vẻ', 'https://www.youtube.com/watch?v=mock', 290, FALSE),
(4, 'document', 'Bộ slide thuyết trình mẫu về Trí tuệ Nhân tạo thế hệ mới', 'https://drive.google.com/mock-file', 275, FALSE),
(5, 'video', 'Học lập trình Scratch bài 1: Khởi động và tạo nhân vật đầu tiên', 'https://www.youtube.com/watch?v=mock', 0, TRUE),
(6, 'document', 'Bộ câu hỏi trắc nghiệm ôn tập An toàn thông tin tiểu học', 'https://drive.google.com/mock-file', 0, TRUE),
(7, 'game', 'Thử thách gõ phím nhanh cùng Gấu vàng (Game bổ trợ)', NULL, NULL, TRUE),
(8, 'document', 'Đề bài tập thực hành thiết kế sơ đồ tư duy Mindmap', 'https://drive.google.com/mock-file', 0, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Seed: Sổ rèn luyện kết qủa hàng tuần
INSERT INTO assessments (id, student_id, term, score, comment, parent_signed) VALUES
(1, 101, 'weekly', 9.5, 'Con tiếp thu bài rùa Logo rất nhanh nhẹn, gõ mười ngón chuẩn chỉnh và rèn luyện tốt.', TRUE),
(2, 101, 'mid_term_1', 9.0, 'Đạt kết quả tốt trong đợt kiểm tra thực hành vẽ Scratch.', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Seed: Tin nhắn Zalo/SMS liên hệ
INSERT INTO parent_messages (id, parent_name, date, msg, student_name) VALUES
(1, 'Mẹ Minh Quân', 'Hôm nay', 'Cảm ơn thầy đã động viên con ạ. Tối nay về con thích thú khoe được thầy thưởng 2 Sao vàng.', 'Lê Minh Quân')
ON CONFLICT (id) DO NOTHING;

-- Seed: Album ảnh rực rỡ vui vẻ lớp học
INSERT INTO class_photos (id, title, author, url, likes) VALUES
(1, 'Tiết thực hành lập trình mê cung rực rỡ sáng tạo của lớp 4A', 'Lê Minh Quân', 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=600&q=80', 15),
(2, 'Thi đấu gõ phím mười ngón siêu tốc độ giữa học kỳ', 'Trần Mai Chi', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80', 21),
(3, 'Vinh danh những ngôi sao đạt bảng vàng tuần học thứ 32', 'Thầy Nguyễn Minh', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', 32)
ON CONFLICT (id) DO NOTHING;

-- Seed: Video hoạt động thực hành
INSERT INTO class_videos (id, title, author, duration, views) VALUES
(1, 'Tiểu phẩm vui: Khi chú gấu vàng Scratch bị lập trình nhầm hướng', 'Vũ Gia Bảo', '1:45', 105),
(2, 'Giáo viên và học sinh chia sẻ trải nghiệm kính VR thực tế ảo', 'Thầy Nguyễn Minh', '3:20', 240),
(3, 'Học sinh khối 4 hướng dẫn các em khối 3 cách bật nguồn máy tính', 'Phạm Bảo Nam', '2:10', 180)
ON CONFLICT (id) DO NOTHING;

-- Seed: Cài đặt tài khoản vai trò xác thực
INSERT INTO user_accounts (username, role, full_name, student_id, target_class_id) VALUES
('admin', 'admin', 'Quản trị viên IT', NULL, NULL),
('teacher', 'teacher', 'Thầy Nguyễn Minh', NULL, NULL),
('student', 'student', 'Bé Lê Minh Quân', 101, 1),
('parent', 'parent', 'Mẹ Lê Minh Quân', 101, 1)
ON CONFLICT (username) DO NOTHING;
