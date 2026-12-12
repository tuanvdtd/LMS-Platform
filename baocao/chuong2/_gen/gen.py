"""Sinh biểu đồ use case và biểu đồ hoạt động Chương 2 ra file .drawio.

python gen.py  ->  ../Chuong2.drawio (nhiều trang) + pages/<slug>.xml (từng trang, để render.mjs xuất PNG)
"""
import html
import os

OUT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(OUT)

INK, MUTED, SOFT, RULE = '#2d3142', '#4f5d75', '#5a6580', '#bfc0c0'
ACC, ACC_T, EXT, HEAD = '#bf4520', '#faf0ed', '#f4f4f6', '#ececee'
SANS = 'fontFamily=Geist;fontSource=https%3A%2F%2Ffonts.googleapis.com%2Fcss%3Ffamily%3DGeist;'
MONO = 'fontFamily=Geist Mono;fontSource=https%3A%2F%2Ffonts.googleapis.com%2Fcss%3Ffamily%3DGeist%2BMono;'

S_UC = f'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor={INK};strokeWidth=1.2;fontColor={INK};fontSize=14;spacing=10;{SANS}'
S_UC_ACC = f'ellipse;whiteSpace=wrap;html=1;fillColor={ACC_T};strokeColor={ACC};strokeWidth=1.6;fontColor={INK};fontSize=14;spacing=10;{SANS}'
S_ACTOR = f'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor={INK};strokeWidth=1.4;fontColor={INK};fontSize=14;fontStyle=1;labelBackgroundColor=#ffffff;{SANS}'
S_SYS = f'rounded=1;arcSize=6;absoluteArcSize=1;whiteSpace=wrap;html=1;fillColor={EXT};strokeColor={MUTED};strokeWidth=1.2;fontColor={INK};fontSize=14;fontStyle=1;{SANS}'
S_BOUND = f'rounded=1;arcSize=10;absoluteArcSize=1;html=1;fillColor=none;strokeColor={RULE};strokeWidth=1.2;verticalAlign=top;align=left;spacingLeft=14;spacingTop=6;fontColor={SOFT};fontSize=11;{MONO}'
S_ASSOC = f'endArrow=none;html=1;rounded=0;strokeColor={MUTED};strokeWidth=1.2;'
S_DEP = f'endArrow=open;endSize=10;dashed=1;dashPattern=5 4;html=1;rounded=0;strokeColor={MUTED};strokeWidth=1.2;fontColor={SOFT};fontSize=11;labelBackgroundColor=#ffffff;{MONO}'
S_GEN = f'endArrow=block;endFill=0;endSize=14;html=1;rounded=0;strokeColor={INK};strokeWidth=1.2;'
S_NOTE = f'text;html=1;align=left;verticalAlign=middle;fontColor={SOFT};fontSize=12;{SANS}'

S_LANE = f'swimlane;startSize=36;html=1;fillColor={HEAD};swimlaneFillColor=#ffffff;strokeColor={INK};strokeWidth=1.2;fontColor={INK};fontSize=14;fontStyle=1;collapsible=0;{SANS}'
S_ACT = f'rounded=1;arcSize=24;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor={INK};strokeWidth=1.2;fontColor={INK};fontSize=13;spacing=6;{SANS}'
S_ACT_ACC = f'rounded=1;arcSize=24;whiteSpace=wrap;html=1;fillColor={ACC_T};strokeColor={ACC};strokeWidth=1.6;fontColor={INK};fontSize=13;spacing=6;{SANS}'
S_START = f'ellipse;html=1;aspect=fixed;fillColor={INK};strokeColor=none;'
S_END = f'ellipse;html=1;shape=endState;aspect=fixed;fillColor={INK};strokeColor={INK};strokeWidth=1.2;'
S_DEC = f'rhombus;html=1;fillColor=#ffffff;strokeColor={INK};strokeWidth=1.2;'
S_BAR = f'html=1;fillColor={INK};strokeColor=none;'
S_FLOW = f'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;endSize=7;strokeColor={MUTED};strokeWidth=1.2;fontColor={SOFT};fontSize=11;labelBackgroundColor=#ffffff;{MONO}'


def esc(s):
    return html.escape(s, quote=True)


class Page:
    def __init__(self, slug, name):
        self.slug, self.name, self.cells, self.n = slug, name, [], 0

    def _id(self):
        self.n += 1
        return f'{self.slug}-{self.n}'

    def v(self, label, x, y, w, h, style, parent='1'):
        i = self._id()
        self.cells.append(
            f'<mxCell id="{i}" value="{esc(label)}" style="{style}" vertex="1" parent="{parent}">'
            f'<mxGeometry x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" as="geometry"/></mxCell>')
        return i

    def e(self, src, dst, style, label='', pos=None, points=()):
        i = self._id()
        pts = ''.join(f'<mxPoint x="{x:g}" y="{y:g}"/>' for x, y in points)
        pts = f'<Array as="points">{pts}</Array>' if pts else ''
        xs = f' x="{pos:g}"' if pos is not None else ''
        self.cells.append(
            f'<mxCell id="{i}" value="{esc(label)}" style="{style}" edge="1" parent="1" source="{src}" target="{dst}">'
            f'<mxGeometry{xs} relative="1" as="geometry">{pts}</mxGeometry></mxCell>')
        return i

    def xml(self):
        body = ''.join(self.cells)
        return (f'<diagram id="{self.slug}" name="{esc(self.name)}">'
                f'<mxGraphModel grid="1" gridSize="4" guides="1" page="0" background="#ffffff" math="0" shadow="0">'
                f'<root><mxCell id="0"/><mxCell id="1" parent="0"/>{body}</root></mxGraphModel></diagram>')


# ---------- Biểu đồ use case ----------
UW, UH, PITCH = 204, 56, 76
C0 = 320
COLX = [C0, C0 + UW + 88]
TOP = 64


def ucy(row):
    return TOP + row * PITCH


def usecase(slug, name, boundary, ucs, actors, deps=(), gens=(), legend=False):
    """ucs: (key, label, col, row, accent) ; actors: (key, label, side, row, links, kind)"""
    p = Page(slug, name)
    cols = {c for _, _, c, _, _ in ucs}
    bx = C0 - 36
    bright = COLX[max(cols)] + UW + 36
    rows = [r for _, _, _, r, _ in ucs]
    by = ucy(min(rows)) - 48
    bh = ucy(max(rows)) + UH + 28 - by
    p.v(boundary, bx, by, bright - bx, bh, S_BOUND)

    pos = {}
    for key, label, col, row, acc in ucs:
        pos[key] = (COLX[col], ucy(row))

    ids = {}
    for key, label, side, row, links, kind in actors:
        cy = ucy(row) + UH / 2
        if kind == 'sys':
            w, h = 136, 52
            x = bright + 72 if side == 'R' else bx - 72 - w
            ids[key] = p.v(f'<span style="font-family:Geist Mono;font-size:10px;font-weight:400;color:{SOFT}">«hệ thống ngoài»</span><br>{label}',
                           x, cy - h / 2, w, h, S_SYS)
        else:
            x = 72 - 15 if side == 'L' else bright + 150 - 15
            ids[key] = p.v(label, x, cy - 30, 30, 60, S_ACTOR)

    uc_ids = {}
    edges = []
    for key, label, side, row, links, kind in actors:
        for t in links:
            edges.append((key, t, side, kind))
    # cạnh vẽ trước nút để nằm dưới
    for key, label, col, row, acc in ucs:
        uc_ids[key] = None
    order_edges = []
    for a, t, side, kind in edges:
        order_edges.append(('assoc', a, t, side, kind))
    for kind, src, dst in deps:
        order_edges.append((kind, src, dst, None, None))
    for child, parent in gens:
        order_edges.append(('gen', child, parent, None, None))

    # Tạo nút use case trước để có id, rồi chuyển cạnh lên đầu danh sách cell
    for key, label, col, row, acc in ucs:
        x, y = pos[key]
        uc_ids[key] = p.v(label, x, y, UW, UH, S_UC_ACC if acc else S_UC)
    node_cells = p.cells[:]
    p.cells = []
    for kind, a, b, side, akind in order_edges:
        if kind == 'assoc':
            st = S_ASSOC + ('entryX=0;' if side == 'L' else 'entryX=1;') + 'entryY=0.5;entryDx=0;entryDy=0;entryPerimeter=0;'
            if akind != 'sys':
                st += 'exitX=1;exitY=0.36;exitDx=0;exitDy=0;exitPerimeter=0;' if side == 'L' else 'exitX=0;exitY=0.36;exitDx=0;exitDy=0;exitPerimeter=0;'
            p.e(ids[a], uc_ids[b], st)
        elif kind in ('include', 'extend'):
            p.e(uc_ids[a], uc_ids[b], S_DEP, f'«{kind}»')
        else:
            p.e(ids[a], ids[b], S_GEN + 'exitX=0.5;exitY=0;exitDx=0;exitDy=0;exitPerimeter=0;entryX=0.5;entryY=1.55;entryDx=0;entryDy=0;entryPerimeter=0;')
    edge_cells = p.cells
    p.cells = node_cells[:1] + edge_cells + node_cells[1:]

    if legend:
        ly = by + bh + 20
        p.v('', bx, ly, 36, 18, S_UC_ACC)
        p.v('Use case được đặc tả chi tiết ở mục 2.3', bx + 44, ly - 3, 320, 24, S_NOTE)
    return p


# ---------- Biểu đồ hoạt động ----------
LW, ROW, HDR = 236, 72, 36
AW, AH = 188, 52
PORT = {'N': (0.5, 0), 'S': (0.5, 1), 'E': (1, 0.5), 'W': (0, 0.5)}


def Y(row):
    return HDR + 32 + row * ROW


def activity(slug, name, lanes, nodes, flows, rows, lw=LW):
    p = Page(slug, name)
    lane_ids = [p.v(t, i * lw, 0, lw, HDR + 32 + rows * ROW + 36, S_LANE) for i, t in enumerate(lanes)]
    info = {}
    node_cells = []
    for key, lane, row, kind, label, *rest in nodes:
        dx = rest[0] if rest else 0
        cx = lw / 2 + dx
        cy = HDR + 32 + row * ROW
        w, h, st = {
            'start': (24, 24, S_START), 'end': (28, 28, S_END), 'dec': (36, 36, S_DEC),
            'bar': (150, 6, S_BAR), 'act': (AW, AH, S_ACT), 'acc': (AW, AH, S_ACT_ACC),
        }[kind]
        info[key] = (lane, row, kind)
        info[key] = (lane, row, kind, p.v(label if kind in ('act', 'acc') else '', cx - w / 2, cy - h / 2, w, h, st, parent=lane_ids[lane]))
    node_cells = p.cells[len(lanes):]
    p.cells = p.cells[:len(lanes)]
    for src, dst, label, *rest in flows:
        o = rest[0] if rest else {}
        sl, sr, sk, sid = info[src]
        dl, dr, dk, did = info[dst]
        ex = o.get('exit')
        en = o.get('entry')
        if ex is None:
            if sl == dl:
                ex = 'S' if dr > sr else 'N'
            else:
                ex = 'E' if dl > sl else 'W'
        if en is None:
            if sl == dl:
                en = 'N' if dr > sr else 'S'
            elif dr == sr:
                en = 'W' if dl > sl else 'E'
            else:
                en = 'N' if dr > sr else ('W' if dl > sl else 'E')
        exy = PORT[ex] if isinstance(ex, str) else ex
        eny = PORT[en] if isinstance(en, str) else en
        st = (S_FLOW + f'exitX={exy[0]:g};exitY={exy[1]:g};exitDx=0;exitDy=0;exitPerimeter=0;'
              f'entryX={eny[0]:g};entryY={eny[1]:g};entryDx=0;entryDy=0;entryPerimeter=0;')
        p.e(sid, did, st, label, pos=o.get('pos', -0.35 if label else None), points=o.get('points', ()))
    p.cells = p.cells[:len(lanes)] + node_cells + p.cells[len(lanes):]
    return p


# ======================= MÔ HÌNH =======================
pages = []

# Hình: use case tổng quát
pages.append(usecase(
    'uc-tong-quat', 'UC tổng quát', 'AOLUMI',
    [
        ('tracuu', 'Tra cứu khóa học', 0, 0, False),
        ('taikhoan', 'Quản lý tài khoản', 0, 1, False),
        ('congdong', 'Tương tác cộng đồng', 0, 2, False),
        ('mua', 'Mua khóa học', 0, 3, False),
        ('hoc', 'Học khóa học', 0, 4, False),
        ('kynang', 'Đánh giá kỹ năng', 0, 5, False),
        ('qlkhoa', 'Quản lý khóa học', 0, 6, False),
        ('gvcc', 'Đăng ký giảng viên cao cấp', 0, 7, False),
        ('phantich', 'Xem phân tích giảng dạy', 0, 8, False),
        ('kiemduyet', 'Kiểm duyệt nội dung', 0, 9, False),
        ('quantri', 'Quản trị hệ thống', 0, 10, False),
    ],
    [
        ('khach', 'Khách', 'L', 1, ['tracuu', 'taikhoan', 'congdong'], 'human'),
        ('hv', 'Học viên', 'L', 4, ['mua', 'hoc', 'kynang'], 'human'),
        ('gv', 'Giảng viên', 'L', 7, ['qlkhoa', 'gvcc', 'phantich'], 'human'),
        ('stripe', 'Stripe', 'R', 3, ['mua'], 'sys'),
        ('didit', 'Didit', 'R', 7, ['gvcc'], 'sys'),
        ('kdv', 'Kiểm duyệt viên', 'R', 8.7, ['kiemduyet'], 'human'),
        ('qtv', 'Quản trị viên', 'R', 10.7, ['quantri'], 'human'),
    ],
    gens=[('hv', 'khach'), ('gv', 'hv'), ('qtv', 'kdv')],
))

pages.append(usecase(
    'uc-tai-khoan', 'UC Quản lý tài khoản', 'AOLUMI · QUẢN LÝ TÀI KHOẢN',
    [
        ('dangky', 'Đăng ký tài khoản', 0, 0, False),
        ('dangnhap', 'Đăng nhập', 0, 1, False),
        ('khoiphuc', 'Khôi phục mật khẩu', 0, 2, False),
        ('hoso', 'Cập nhật hồ sơ cá nhân', 0, 3, False),
        ('lotrinh', 'Thiết lập lộ trình học', 0, 4, False),
        ('doimk', 'Đổi mật khẩu', 0, 5, False),
        ('2fa', 'Thiết lập xác thực hai lớp', 0, 6, False),
        ('lienket', 'Liên kết tài khoản Google, GitHub', 0, 7, False),
        ('phien', 'Quản lý phiên đăng nhập', 0, 8, False),
        ('trogv', 'Trở thành giảng viên', 0, 9, False),
        ('xt2', 'Xác thực hai lớp khi đăng nhập', 1, 1, False),
    ],
    [
        ('khach', 'Khách', 'L', 1, ['dangky', 'dangnhap', 'khoiphuc'], 'human'),
        ('hv', 'Học viên', 'L', 6, ['hoso', 'lotrinh', 'doimk', '2fa', 'lienket', 'phien', 'trogv'], 'human'),
    ],
    deps=[('extend', 'xt2', 'dangnhap')],
    gens=[('hv', 'khach')],
))

pages.append(usecase(
    'uc-tra-cuu', 'UC Tra cứu khóa học', 'AOLUMI · TRA CỨU KHÓA HỌC',
    [
        ('danhmuc', 'Duyệt khóa học theo danh mục', 0, 0, False),
        ('timkiem', 'Tìm kiếm khóa học', 0, 1, False),
        ('chude', 'Xem trang chủ đề', 0, 2, False),
        ('chitiet', 'Xem chi tiết khóa học', 0, 3, False),
        ('hocthu', 'Học thử bài xem trước', 1, 2.5, False),
        ('danhgia', 'Xem đánh giá khóa học', 1, 3.5, False),
    ],
    [('khach', 'Khách', 'L', 1.5, ['danhmuc', 'timkiem', 'chude', 'chitiet'], 'human')],
    deps=[('extend', 'hocthu', 'chitiet'), ('extend', 'danhgia', 'chitiet')],
))

pages.append(usecase(
    'uc-mua-khoa', 'UC Mua khóa học', 'AOLUMI · MUA KHÓA HỌC',
    [
        ('giohang', 'Quản lý giỏ hàng', 0, 0, False),
        ('mienphi', 'Ghi danh khóa học miễn phí', 0, 1, False),
        ('thanhtoan', 'Thanh toán khóa học', 0, 2, True),
        ('donhang', 'Xem lịch sử đơn hàng', 0, 3, False),
        ('hoantien', 'Yêu cầu hoàn tiền', 0, 4, False),
        ('magiam', 'Áp dụng mã giảm giá', 1, 1, False),
    ],
    [
        ('hv', 'Học viên', 'L', 2, ['giohang', 'mienphi', 'thanhtoan', 'donhang', 'hoantien'], 'human'),
        ('stripe', 'Stripe', 'R', 2, ['thanhtoan'], 'sys'),
    ],
    deps=[('extend', 'magiam', 'thanhtoan')],
    legend=True,
))

pages.append(usecase(
    'uc-hoc-khoa', 'UC Học khóa học', 'AOLUMI · HỌC KHÓA HỌC',
    [
        ('tiendo', 'Theo dõi tiến độ học tập', 0, 0, False),
        ('video', 'Xem bài giảng video', 0, 1, False),
        ('tailieu', 'Tải tài liệu bài học', 0, 2, False),
        ('quiz', 'Làm bài trắc nghiệm', 0, 3, True),
        ('code', 'Làm bài tập lập trình', 0, 4, True),
        ('hoidap', 'Hỏi đáp trong bài học', 0, 5, False),
        ('danhgia', 'Đánh giá khóa học', 0, 6, False),
        ('chungchi', 'Nhận chứng chỉ hoàn thành', 0, 7, False),
        ('ghichu', 'Ghi chú theo mốc thời gian video', 1, 1, False),
        ('chaythu', 'Chạy thử mã nguồn', 1, 4, False),
    ],
    [('hv', 'Học viên', 'L', 3.5, ['tiendo', 'video', 'tailieu', 'quiz', 'code', 'hoidap', 'danhgia', 'chungchi'], 'human')],
    deps=[('extend', 'ghichu', 'video'), ('extend', 'chaythu', 'code')],
    legend=True,
))

pages.append(usecase(
    'uc-ky-nang', 'UC Đánh giá kỹ năng', 'AOLUMI · ĐÁNH GIÁ KỸ NĂNG',
    [
        ('lambai', 'Làm bài đánh giá kỹ năng', 0, 0, True),
        ('hoso', 'Xem hồ sơ kỹ năng', 0, 1, False),
        ('goiy', 'Xem gợi ý khóa học', 0, 2, False),
    ],
    [('hv', 'Học viên', 'L', 1, ['lambai', 'hoso', 'goiy'], 'human')],
    legend=True,
))

pages.append(usecase(
    'uc-cong-dong', 'UC Tương tác cộng đồng', 'AOLUMI · TƯƠNG TÁC CỘNG ĐỒNG',
    [
        ('doc', 'Đọc bài viết', 0, 0, False),
        ('trang', 'Xem trang cá nhân người dùng', 0, 1, False),
        ('binhluan', 'Thích và bình luận bài viết', 0, 2, False),
        ('nhantin', 'Nhắn tin trao đổi', 0, 3, False),
        ('thongbao', 'Xem thông báo', 0, 4, False),
        ('baocao', 'Báo cáo vi phạm', 0, 5, False),
        ('viet', 'Viết bài viết', 0, 6, False),
        ('qlbai', 'Quản lý bài viết của tôi', 0, 7, False),
    ],
    [
        ('khach', 'Khách', 'L', 0.5, ['doc', 'trang'], 'human'),
        ('hv', 'Học viên', 'L', 3.5, ['binhluan', 'nhantin', 'thongbao', 'baocao'], 'human'),
        ('gv', 'Giảng viên', 'L', 6.5, ['viet', 'qlbai'], 'human'),
    ],
    gens=[('hv', 'khach'), ('gv', 'hv')],
))

pages.append(usecase(
    'uc-quan-ly-khoa', 'UC Quản lý khóa học', 'AOLUMI · QUẢN LÝ KHÓA HỌC',
    [
        ('tao', 'Tạo khóa học', 0, 0, False),
        ('thongtin', 'Cập nhật thông tin khóa học', 0, 1, False),
        ('thuvien', 'Quản lý thư viện video', 0, 2, False),
        ('chuongtrinh', 'Soạn chương trình học', 0, 3, False),
        ('gia', 'Đặt giá khóa học', 0, 4, False),
        ('coupon', 'Tạo mã giảm giá', 0, 5, False),
        ('guiduyet', 'Gửi duyệt khóa học', 0, 6, False),
        ('hoidap', 'Trả lời hỏi đáp', 0, 7, False),
        ('quiz', 'Soạn bài trắc nghiệm', 1, 2.5, False),
        ('code', 'Soạn bài tập lập trình', 1, 3.5, False),
    ],
    [('gv', 'Giảng viên', 'L', 3.5, ['tao', 'thongtin', 'thuvien', 'chuongtrinh', 'gia', 'coupon', 'guiduyet', 'hoidap'], 'human')],
    deps=[('extend', 'quiz', 'chuongtrinh'), ('extend', 'code', 'chuongtrinh')],
))

pages.append(usecase(
    'uc-gv-cao-cap', 'UC Đăng ký giảng viên cao cấp', 'AOLUMI · ĐĂNG KÝ GIẢNG VIÊN CAO CẤP',
    [
        ('hoso', 'Khai hồ sơ chuyên môn', 0, 0, False),
        ('dieukhoan', 'Đồng ý điều khoản chia doanh thu', 0, 1, False),
        ('danhtinh', 'Xác minh danh tính', 0, 2, False),
        ('taikhoan', 'Khai tài khoản nhận tiền', 0, 3, False),
        ('gui', 'Gửi hồ sơ giảng viên cao cấp', 0, 4, True),
    ],
    [
        ('gv', 'Giảng viên', 'L', 2, ['hoso', 'dieukhoan', 'danhtinh', 'taikhoan', 'gui'], 'human'),
        ('didit', 'Didit', 'R', 2, ['danhtinh'], 'sys'),
    ],
    legend=True,
))

pages.append(usecase(
    'uc-phan-tich', 'UC Xem phân tích giảng dạy', 'AOLUMI · XEM PHÂN TÍCH GIẢNG DẠY',
    [
        ('tongquan', 'Xem tổng quan giảng dạy', 0, 0, False),
        ('doanhthu', 'Xem doanh thu và chi trả', 0, 1, False),
        ('tuongtac', 'Xem mức độ tương tác', 0, 2, False),
        ('chatluong', 'Xem chất lượng bài kiểm tra', 0, 3, False),
        ('hocvien', 'Theo dõi học viên', 0, 4, False),
    ],
    [('gv', 'Giảng viên', 'L', 2, ['tongquan', 'doanhthu', 'tuongtac', 'chatluong', 'hocvien'], 'human')],
))

pages.append(usecase(
    'uc-kiem-duyet', 'UC Kiểm duyệt nội dung', 'AOLUMI · KIỂM DUYỆT NỘI DUNG',
    [
        ('duyetkhoa', 'Duyệt khóa học', 0, 0, True),
        ('nganhang', 'Quản lý ngân hàng câu hỏi kỹ năng', 0, 1, False),
        ('duyetgv', 'Duyệt hồ sơ giảng viên cao cấp', 0, 2.5, False),
        ('baocao', 'Xử lý báo cáo vi phạm', 0, 3.5, False),
        ('khoiphuc', 'Khôi phục nội dung đã gỡ', 0, 4.5, False),
        ('go', 'Gỡ khóa học, bài viết vi phạm', 1, 3.5, False),
    ],
    [
        ('kdv', 'Kiểm duyệt viên', 'L', 0.5, ['duyetkhoa', 'nganhang'], 'human'),
        ('qtv', 'Quản trị viên', 'L', 3.5, ['duyetgv', 'baocao', 'khoiphuc'], 'human'),
    ],
    deps=[('extend', 'go', 'baocao')],
    gens=[('qtv', 'kdv')],
    legend=True,
))

pages.append(usecase(
    'uc-quan-tri', 'UC Quản trị hệ thống', 'AOLUMI · QUẢN TRỊ HỆ THỐNG',
    [
        ('tongquan', 'Xem tổng quan hệ thống', 0, 0, False),
        ('nguoidung', 'Quản lý người dùng', 0, 1, False),
        ('kdv', 'Quản lý kiểm duyệt viên', 0, 2, False),
        ('donhang', 'Quản lý đơn hàng', 0, 3, False),
        ('hoantien', 'Xử lý yêu cầu hoàn tiền', 0, 4, True),
        ('chitra', 'Chốt kỳ và chi trả doanh thu', 0, 5, False),
        ('tyle', 'Cấu hình tỷ lệ chia doanh thu', 0, 6, False),
    ],
    [
        ('qtv', 'Quản trị viên', 'L', 3, ['tongquan', 'nguoidung', 'kdv', 'donhang', 'hoantien', 'chitra', 'tyle'], 'human'),
        ('stripe', 'Stripe', 'R', 4, ['hoantien'], 'sys'),
    ],
    legend=True,
))

# ---------- Biểu đồ hoạt động ----------
pages.append(activity(
    'ad-thanh-toan', 'HĐ Thanh toán khóa học', ['Học viên', 'Hệ thống', 'Stripe'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Bấm Thanh toán, nhập mã giảm giá nếu có'),
        ('a2', 1, 1, 'act', 'Kiểm tra giỏ hàng và mã giảm giá'),
        ('d1', 1, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Xem thông báo lỗi'),
        ('e1', 0, 3, 'end', ''),
        ('a4', 1, 3.2, 'act', 'Tạo đơn chờ thanh toán, giữ lượt mã giảm giá'),
        ('a6', 2, 3.2, 'act', 'Tạo phiên thanh toán'),
        ('a7', 0, 4.4, 'act', 'Nhập thông tin thẻ trên trang Stripe'),
        ('a8', 2, 5.4, 'act', 'Xử lý giao dịch'),
        ('d2', 2, 6.4, 'dec', ''),
        ('a15', 1, 6.4, 'act', 'Hủy đơn, trả lại lượt mã giảm giá'),
        ('e3', 1, 7.4, 'end', ''),
        ('a12', 1, 8.6, 'acc', 'Xác thực webhook, ghi danh học viên vào khóa học'),
        ('a13', 0, 8.6, 'act', 'Vào học khóa học đã mua'),
        ('e2', 0, 9.6, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'không hợp lệ', {'pos': -0.2}),
        ('a3', 'e1', ''),
        ('d1', 'a4', 'hợp lệ', {'pos': -0.1}),
        ('a4', 'a6', ''),
        ('a6', 'a7', '', {'exit': 'S', 'entry': 'E'}),
        ('a7', 'a8', '', {'exit': 'S', 'entry': 'W'}),
        ('a8', 'd2', ''),
        ('d2', 'a15', 'hết hạn, hủy', {'pos': -0.1}),
        ('a15', 'e3', ''),
        ('d2', 'a12', 'thành công', {'exit': 'S', 'entry': 'E', 'pos': -0.5}),
        ('a12', 'a13', ''),
        ('a13', 'e2', ''),
    ],
    rows=10,
))

pages.append(activity(
    'ad-nop-bai-code', 'HĐ Làm bài tập lập trình', ['Học viên', 'Hệ thống', 'Bộ chấm bài'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Viết mã nguồn và bấm Nộp bài'),
        ('a2', 1, 1, 'act', 'Kiểm tra ghi danh và ngôn ngữ lập trình'),
        ('d1', 1, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Theo dõi bài đang chờ chấm'),
        ('e1', 0, 3, 'end', ''),
        ('a4', 1, 3.2, 'act', 'Tạo bài nộp chờ chấm, đưa vào hàng đợi'),
        ('f1', 1, 4.2, 'bar', ''),
        ('a5', 0, 5.2, 'act', 'Tiếp tục học trong lúc chờ'),
        ('a6', 2, 5.2, 'act', 'Nhận bài nộp từ hàng đợi'),
        ('a7', 2, 6.2, 'acc', 'Biên dịch, chạy từng test case trong sandbox'),
        ('a8', 2, 7.2, 'act', 'Lưu kết quả và điểm, ghi nhận hoàn thành nếu đạt'),
        ('a9', 1, 8.2, 'act', 'Tạo thông báo, đẩy qua kết nối thời gian thực'),
        ('j1', 0, 9.2, 'bar', ''),
        ('a10', 0, 10.2, 'act', 'Xem kết quả chấm từng test case'),
        ('e2', 0, 11.2, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'đang có bài chờ', {'pos': -0.15}),
        ('a3', 'e1', ''),
        ('d1', 'a4', 'không', {'pos': -0.1}),
        ('a4', 'f1', ''),
        ('f1', 'a5', '', {'exit': (0, 0.5), 'entry': 'N'}),
        ('f1', 'a6', '', {'exit': (1, 0.5), 'entry': 'N'}),
        ('a6', 'a7', ''),
        ('a7', 'a8', ''),
        ('a8', 'a9', '', {'exit': 'S', 'entry': 'E'}),
        ('a5', 'j1', '', {'exit': 'S', 'entry': 'N'}),
        ('a9', 'j1', '', {'exit': 'S', 'entry': 'E'}),
        ('j1', 'a10', ''),
        ('a10', 'e2', ''),
    ],
    rows=11,
))

pages.append(activity(
    'ad-danh-gia-ky-nang', 'HĐ Làm bài đánh giá kỹ năng', ['Học viên', 'Hệ thống'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Chọn chủ đề và bắt đầu bài đánh giá'),
        ('a2', 1, 1, 'act', 'Kiểm tra thời gian chờ 24 giờ từ lượt trước'),
        ('d1', 1, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Xem thời điểm được làm lại'),
        ('e1', 0, 3, 'end', ''),
        ('a4', 1, 3.2, 'act', 'Tạo lượt làm bài, chọn câu có độ khó sát năng lực'),
        ('a5', 0, 4.4, 'act', 'Chọn đáp án và gửi'),
        ('a6', 1, 5.4, 'acc', 'Chấm câu, cập nhật điểm Elo của học viên và câu hỏi'),
        ('d2', 1, 6.4, 'dec', ''),
        ('a7', 1, 4.4, 'act', 'Chọn câu tiếp theo theo điểm mới', 0),
        ('a8', 1, 7.6, 'act', 'Kết thúc lượt, tính độ thành thạo chủ đề'),
        ('a9', 0, 7.6, 'act', 'Xem kết quả và mức thay đổi'),
        ('e2', 0, 8.6, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'đang chờ', {'pos': -0.1}),
        ('a3', 'e1', ''),
        ('d1', 'a4', 'được làm', {'pos': -0.1}),
        ('a4', 'a5', '', {'exit': 'W', 'entry': (0.8, 0)}),
        ('a5', 'a6', '', {'exit': 'S', 'entry': 'W'}),
        ('a6', 'd2', ''),
        ('d2', 'a7', 'chưa xong', {'exit': 'E', 'entry': 'E', 'pos': -0.82,
                                          'points': [(LW + LW - 14, HDR + 32 + 6.4 * ROW), (LW + LW - 14, HDR + 32 + 4.4 * ROW)]}),
        ('a7', 'a5', ''),
        ('d2', 'a8', 'đủ 12 câu hoặc hết giờ', {'pos': -0.15}),
        ('a8', 'a9', ''),
        ('a9', 'e2', ''),
    ],
    rows=8.6,
))

pages.append(activity(
    'ad-duyet-khoa', 'HĐ Duyệt khóa học', ['Giảng viên', 'Hệ thống', 'Kiểm duyệt viên'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Gửi duyệt khóa học'),
        ('a2', 1, 1, 'act', 'Kiểm tra danh sách điều kiện của khóa học'),
        ('d1', 1, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Bổ sung các mục còn thiếu'),
        ('a4', 1, 3.2, 'act', 'Chuyển khóa sang chờ duyệt, tạo yêu cầu duyệt'),
        ('a5', 2, 4.2, 'acc', 'Mở yêu cầu thuộc danh mục được giao'),
        ('a6', 2, 5.2, 'act', 'Xem nội dung, video và tài liệu của khóa học'),
        ('d2', 2, 6.2, 'dec', ''),
        ('a8', 1, 6.2, 'act', 'Xuất bản khóa học lên danh mục'),
        ('a7', 2, 7.4, 'act', 'Nhập lý do từ chối'),
        ('a9', 1, 8.4, 'act', 'Trả khóa học về bản nháp'),
        ('a10', 1, 9.6, 'act', 'Gửi thông báo và email kết quả'),
        ('a11', 0, 9.6, 'act', 'Nhận kết quả duyệt'),
        ('e2', 0, 10.6, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'chưa đạt', {'pos': -0.1}),
        ('a3', 'a1', '', {'exit': 'N', 'entry': 'S'}),
        ('d1', 'a4', 'đạt', {'pos': -0.1}),
        ('a4', 'a5', ''),
        ('a5', 'a6', ''),
        ('a6', 'd2', ''),
        ('d2', 'a8', 'đạt yêu cầu', {'pos': -0.1}),
        ('d2', 'a7', 'từ chối', {'pos': -0.2}),
        ('a7', 'a9', '', {'exit': 'S', 'entry': 'E'}),
        ('a8', 'a10', '', {'exit': 'W', 'entry': (0, 0.25),
                           'points': [(LW + 14, HDR + 32 + 6.2 * ROW), (LW + 14, HDR + 32 + 9.6 * ROW - 13)]}),
        ('a9', 'a10', ''),
        ('a10', 'a11', '', {'exit': (0, 0.75), 'entry': (1, 0.75)}),
        ('a11', 'e2', ''),
    ],
    rows=10.6,
))


pages.append(activity(
    'ad-gv-cao-cap', 'HĐ Gửi hồ sơ giảng viên cao cấp', ['Giảng viên', 'Hệ thống', 'Didit', 'Quản trị viên'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Khai hồ sơ chuyên môn, đồng ý điều khoản'),
        ('a2', 0, 2, 'act', 'Bắt đầu xác minh danh tính'),
        ('a3', 1, 2, 'act', 'Tạo phiên xác minh với Didit'),
        ('a4', 0, 3, 'act', 'Chụp giấy tờ tùy thân và khuôn mặt'),
        ('a5', 2, 4, 'act', 'Đối chiếu giấy tờ, báo kết quả qua webhook'),
        ('a6', 1, 5, 'acc', 'Lấy kết quả, kiểm tra giấy tờ chưa dùng ở tài khoản khác'),
        ('d1', 1, 6, 'dec', ''),
        ('a7', 0, 6, 'act', 'Xem lý do và xác minh lại'),
        ('a8', 0, 7, 'act', 'Khai tài khoản ngân hàng nhận tiền'),
        ('a9', 0, 8, 'act', 'Gửi hồ sơ'),
        ('a10', 1, 8, 'act', 'Kiểm tra đủ các bước, chuyển hồ sơ sang chờ duyệt'),
        ('a11', 3, 9, 'act', 'Xem xét hồ sơ'),
        ('d2', 3, 10, 'dec', ''),
        ('a12', 1, 10, 'act', 'Kích hoạt giảng viên cao cấp'),
        ('a13', 3, 11, 'act', 'Nhập lý do từ chối'),
        ('a14', 1, 11, 'act', 'Trả hồ sơ về, lưu lý do'),
        ('a15', 0, 12, 'act', 'Nhận thông báo kết quả'),
        ('e', 0, 13, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'a3', ''),
        ('a3', 'a4', '', {'exit': 'S', 'entry': 'E'}),
        ('a4', 'a5', '', {'exit': 'S', 'entry': 'W'}),
        ('a5', 'a6', '', {'exit': 'S', 'entry': 'E'}),
        ('a6', 'd1', ''),
        ('d1', 'a7', 'không đạt', {'pos': -0.2}),
        ('a7', 'a2', '', {'exit': 'W', 'entry': 'W', 'points': [(10, Y(6)), (10, Y(2))]}),
        ('d1', 'a8', 'đạt', {'exit': 'S', 'entry': 'E', 'pos': -0.6}),
        ('a8', 'a9', ''),
        ('a9', 'a10', ''),
        ('a10', 'a11', '', {'exit': 'E', 'entry': 'N'}),
        ('a11', 'd2', ''),
        ('d2', 'a12', 'duyệt', {'pos': -0.5}),
        ('d2', 'a13', 'từ chối', {'pos': -0.2}),
        ('a13', 'a14', ''),
        ('a12', 'a15', '', {'exit': 'W', 'entry': 'N'}),
        ('a14', 'a15', '', {'exit': 'S', 'entry': 'E'}),
        ('a15', 'e', ''),
    ],
    rows=13, lw=212,
))

pages.append(activity(
    'ad-trac-nghiem', 'HĐ Làm bài trắc nghiệm', ['Học viên', 'Hệ thống'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Mở bài trắc nghiệm và bấm Bắt đầu'),
        ('a2', 1, 1, 'act', 'Kiểm tra số lượt còn lại trong 24 giờ'),
        ('d1', 1, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Xem thời điểm được làm lại'),
        ('e1', 0, 3, 'end', ''),
        ('a4', 1, 3.2, 'act', 'Tạo lượt làm, trộn thứ tự câu hỏi nếu có thiết lập'),
        ('a5', 0, 4.4, 'act', 'Chọn đáp án cho từng câu'),
        ('a7', 0, 5.6, 'act', 'Nộp bài hoặc hết thời gian'),
        ('a8', 1, 5.6, 'acc', 'Chấm điểm, so sánh với ngưỡng đạt'),
        ('d2', 1, 6.6, 'dec', ''),
        ('a9', 1, 7.6, 'act', 'Ghi nhận hoàn thành bài học'),
        ('a10', 0, 8.6, 'act', 'Xem điểm và kết quả từng câu'),
        ('e2', 0, 9.6, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'hết lượt', {'pos': -0.1}),
        ('a3', 'e1', ''),
        ('d1', 'a4', 'còn lượt', {'pos': -0.1}),
        ('a4', 'a5', '', {'exit': 'W', 'entry': (0.8, 0)}),
        ('a5', 'a7', ''),
        ('a7', 'a8', ''),
        ('a8', 'd2', ''),
        ('d2', 'a9', 'đạt', {'pos': -0.1}),
        ('d2', 'a10', 'chưa đạt', {'exit': 'W', 'entry': 'N', 'pos': -0.5}),
        ('a9', 'a10', '', {'exit': 'S', 'entry': 'E'}),
        ('a10', 'e2', ''),
    ],
    rows=9.6,
))

pages.append(activity(
    'ad-hoan-tien', 'HĐ Xử lý yêu cầu hoàn tiền', ['Học viên', 'Quản trị viên', 'Hệ thống', 'Stripe'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Gửi yêu cầu hoàn tiền kèm lý do'),
        ('a2', 2, 1, 'act', 'Kiểm tra thời hạn 7 ngày và trạng thái đơn'),
        ('d1', 2, 2, 'dec', ''),
        ('a3', 0, 2, 'act', 'Xem thông báo lỗi'),
        ('e1', 0, 3, 'end', ''),
        ('a4', 2, 3, 'act', 'Lưu yêu cầu ở trạng thái chờ xử lý'),
        ('a5', 1, 4, 'act', 'Xem yêu cầu và thông tin đơn hàng'),
        ('d2', 1, 5, 'dec', ''),
        ('a6', 2, 5, 'act', 'Tạo lệnh hoàn tiền'),
        ('a7', 3, 5, 'act', 'Hoàn tiền về thẻ của học viên'),
        ('a10', 1, 6, 'act', 'Nhập lý do từ chối'),
        ('a8', 2, 7, 'acc', 'Thu hồi ghi danh, chứng chỉ; trừ doanh thu giảng viên'),
        ('a11', 2, 8, 'act', 'Gửi thông báo kết quả'),
        ('a12', 0, 9, 'act', 'Nhận kết quả xử lý'),
        ('e2', 0, 10, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a3', 'không hợp lệ', {'pos': -0.6}),
        ('a3', 'e1', ''),
        ('d1', 'a4', 'hợp lệ', {'pos': -0.1}),
        ('a4', 'a5', '', {'exit': 'W', 'entry': 'N'}),
        ('a5', 'd2', ''),
        ('d2', 'a6', 'duyệt', {'pos': -0.2}),
        ('a6', 'a7', ''),
        ('d2', 'a10', 'từ chối', {'pos': -0.1}),
        ('a7', 'a8', 'webhook', {'exit': 'S', 'entry': 'E', 'pos': 0.3}),
        ('a8', 'a11', ''),
        ('a10', 'a11', '', {'exit': 'S', 'entry': 'W'}),
        ('a11', 'a12', '', {'exit': 'S', 'entry': 'E'}),
        ('a12', 'e2', ''),
    ],
    rows=10, lw=212,
))

pages.append(activity(
    'qt-xuat-ban-khoa', 'QT Xuất bản khóa học', ['Giảng viên', 'Hệ thống', 'Kiểm duyệt viên'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Tạo khóa học, nhập thông tin cơ bản'),
        ('a2', 0, 2, 'act', 'Tải video bài giảng lên'),
        ('a3', 1, 2, 'act', 'Chuyển mã video thành nhiều mức chất lượng'),
        ('a4', 0, 3, 'act', 'Soạn chương trình, bài trắc nghiệm, bài tập lập trình'),
        ('d1', 0, 4, 'dec', ''),
        ('a5', 0, 5, 'act', 'Đăng ký giảng viên cao cấp, đặt giá'),
        ('m1', 0, 6, 'dec', ''),
        ('a6', 0, 7, 'act', 'Gửi duyệt khóa học'),
        ('a7', 1, 7, 'act', 'Kiểm tra điều kiện, tạo yêu cầu duyệt'),
        ('a8', 2, 8, 'acc', 'Duyệt nội dung khóa học'),
        ('d2', 2, 9, 'dec', ''),
        ('a9', 0, 9, 'act', 'Chỉnh sửa theo lý do từ chối'),
        ('a10', 1, 10, 'act', 'Xuất bản khóa học lên danh mục'),
        ('a11', 0, 11, 'act', 'Theo dõi học viên và số liệu phân tích'),
        ('e', 0, 12, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'a3', ''),
        ('a3', 'a4', '', {'exit': 'S', 'entry': 'E'}),
        ('a4', 'd1', ''),
        ('d1', 'a5', 'có phí', {'pos': -0.1}),
        ('d1', 'm1', 'miễn phí', {'exit': 'E', 'entry': 'E', 'pos': -0.75, 'points': [(LW - 12, Y(4)), (LW - 12, Y(6))]}),
        ('a5', 'm1', ''),
        ('m1', 'a6', ''),
        ('a6', 'a7', ''),
        ('a7', 'a8', '', {'exit': 'E', 'entry': 'N'}),
        ('a8', 'd2', ''),
        ('d2', 'a9', 'từ chối', {'pos': -0.8}),
        ('a9', 'a6', '', {'exit': 'N', 'entry': 'S'}),
        ('d2', 'a10', 'duyệt', {'exit': 'S', 'entry': 'E', 'pos': -0.6}),
        ('a10', 'a11', '', {'exit': 'S', 'entry': 'E'}),
        ('a11', 'e', ''),
    ],
    rows=12,
))

pages.append(activity(
    'qt-hoc-tap', 'QT Học tập', ['Học viên', 'Hệ thống'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Tra cứu và xem chi tiết khóa học'),
        ('d1', 0, 2, 'dec', ''),
        ('a2', 1, 2, 'act', 'Thanh toán qua Stripe'),
        ('a4', 1, 3, 'act', 'Ghi danh học viên vào khóa học'),
        ('a5', 0, 4, 'act', 'Học bài giảng, làm bài trắc nghiệm và bài tập'),
        ('a6', 1, 5, 'acc', 'Chấm điểm, cập nhật tiến độ học tập'),
        ('d2', 1, 6, 'dec', ''),
        ('a7', 1, 7, 'act', 'Cấp chứng chỉ có mã xác thực'),
        ('a8', 0, 8, 'act', 'Nhận chứng chỉ, làm bài đánh giá kỹ năng'),
        ('a9', 1, 9, 'act', 'Cập nhật hồ sơ kỹ năng'),
        ('a10', 0, 10, 'act', 'Xem gợi ý khóa học tiếp theo'),
        ('e', 0, 11, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'd1', ''),
        ('d1', 'a2', 'có phí', {'pos': -0.2}),
        ('d1', 'a4', 'miễn phí', {'exit': 'S', 'entry': 'W', 'pos': -0.4}),
        ('a2', 'a4', ''),
        ('a4', 'a5', '', {'exit': 'S', 'entry': 'N'}),
        ('a5', 'a6', '', {'exit': 'E', 'entry': 'N'}),
        ('a6', 'd2', ''),
        ('d2', 'a5', 'chưa xong', {'exit': 'W', 'entry': 'S', 'pos': -0.6}),
        ('d2', 'a7', 'hoàn thành mọi bài', {'pos': -0.1}),
        ('a7', 'a8', '', {'exit': 'S', 'entry': 'E'}),
        ('a8', 'a9', '', {'exit': 'S', 'entry': 'W'}),
        ('a9', 'a10', '', {'exit': 'S', 'entry': 'E'}),
        ('a10', 'e', ''),
    ],
    rows=11,
))

pages.append(activity(
    'qt-chi-tra', 'QT Chia và chi trả doanh thu', ['Học viên', 'Hệ thống', 'Quản trị viên', 'Giảng viên'],
    [
        ('s', 0, 0, 'start', ''),
        ('a1', 0, 1, 'act', 'Thanh toán khóa học'),
        ('a2', 1, 1, 'acc', 'Chia doanh thu theo tỷ lệ, ghi phần của giảng viên'),
        ('d1', 1, 2, 'dec', ''),
        ('a4', 1, 3, 'act', 'Loại khoản đã hoàn, trừ vào kỳ sau nếu đã chi trả'),
        ('m1', 1, 4, 'dec', ''),
        ('a5', 2, 5, 'act', 'Chốt kỳ chi trả khi tháng kết thúc'),
        ('a6', 1, 6, 'act', 'Tính số tiền thực nhận của từng giảng viên'),
        ('a8', 1, 7, 'act', 'Tạo khoản chi trả kèm tài khoản ngân hàng'),
        ('a9', 2, 8, 'act', 'Chuyển khoản, nhập mã giao dịch'),
        ('a10', 1, 9, 'act', 'Đánh dấu đã chi trả, gửi thông báo'),
        ('a11', 3, 10, 'act', 'Xem khoản chi trả trong mục doanh thu'),
        ('e', 3, 11, 'end', ''),
    ],
    [
        ('s', 'a1', ''),
        ('a1', 'a2', ''),
        ('a2', 'd1', ''),
        ('d1', 'a4', 'có hoàn tiền', {'pos': -0.1}),
        ('d1', 'm1', 'không', {'exit': 'E', 'entry': 'E', 'pos': -0.7,
                                'points': [(LW * 2 - 12, Y(2)), (LW * 2 - 12, Y(4))]}),
        ('a4', 'm1', ''),
        ('m1', 'a5', '', {'exit': 'S', 'entry': 'N'}),
        ('a5', 'a6', '', {'exit': 'S', 'entry': 'E'}),
        ('a6', 'a8', ''),
        ('a8', 'a9', '', {'exit': 'E', 'entry': 'N'}),
        ('a9', 'a10', '', {'exit': 'W', 'entry': 'N'}),
        ('a10', 'a11', '', {'exit': 'E', 'entry': 'N'}),
        ('a11', 'e', ''),
    ],
    rows=11,
))

os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)
for p in pages:
    with open(os.path.join(OUT, 'pages', f'{p.slug}.xml'), 'w', encoding='utf-8') as f:
        f.write(f'<mxfile host="gen">{p.xml()}</mxfile>')
with open(os.path.join(ROOT, 'Chuong2.drawio'), 'w', encoding='utf-8') as f:
    f.write('<mxfile host="gen">' + ''.join(p.xml() for p in pages) + '</mxfile>')
print(len(pages), 'pages')
