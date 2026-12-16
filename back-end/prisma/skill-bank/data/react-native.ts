import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 8 câu/domain. React Native hiện hành (New Architecture), React Navigation 7 với native stack.
// Câu tính bố cục đã chạy bằng Yoga, câu đếm lần render đã chạy bằng React 19; hành vi nền tảng đối chiếu reactnative.dev và reactnavigation.org.
// Parent
// Child
export const REACT_NATIVE: SkillSeedQuestion[] = [
  // Core components & styling
  {
    domain: "Core components & styling",
    difficulty: "easy", type: "single_choice",
    stem: "Điều gì xảy ra khi màn hình React Native render `<View>Xin chào</View>` trong bản debug?",
    options: [
      { content: "Chữ hiện ra với kiểu mặc định như trong thẻ `div`" },
      { content: "Chữ hiện ra trên iOS, còn Android bỏ qua" },
      { content: "Chữ hiện ra nhưng không chọn để sao chép được" },
      { content: "Báo lỗi, vì chuỗi phải nằm trong `<Text>`", correct: true },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các object style mà React Native áp dụng được đúng như ý người viết.",
    options: [
      { content: "`{ 'background-color': '#fff' }`" },
      { content: "`{ fontSize: '1.2rem' }`" },
      { content: "`{ margin: '0 auto' }`" },
      { content: "`{ paddingHorizontal: 16 }`", correct: true },
      { content: "`{ backgroundColor: '#fff' }`", correct: true },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "easy", type: "single_choice",
    stem: "`<Image source={{ uri: 'https://cdn.example.com/a.png' }} />` không báo lỗi, URL mở được trên trình duyệt của máy, nhưng màn hình không thấy ảnh. Nguyên nhân thường gặp nhất là gì?",
    options: [
      { content: "Thiếu `resizeMode`, nên ảnh bị thu nhỏ về 0" },
      { content: "Ảnh từ mạng phải được `require` trước khi dùng" },
      { content: "Định dạng PNG từ mạng chỉ hiển thị được trong `<ImageBackground>`" },
      { content: "Thiếu `width` và `height`, nên ảnh có kích thước 0", correct: true },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "medium", type: "single_choice",
    stem: "Ở giao diện sáng, chữ mặc định màu đen. Đoạn sau hiển thị A và C như thế nào?\n\n```jsx\n<View style={{ color: 'red' }}>\n  <Text>A</Text>\n</View>\n<Text style={{ color: 'red' }}>\n  B <Text style={{ fontWeight: 'bold' }}>C</Text>\n</Text>\n```",
    options: [
      { content: "A màu đỏ, C màu đen và in đậm" },
      { content: "A màu đen, C màu đỏ và in đậm", correct: true },
      { content: "A màu đỏ, C màu đỏ và in đậm" },
      { content: "A màu đen, C màu đen và in đậm" },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "medium", type: "single_choice",
    stem: "`active` đang là `false`. `<View>` sau có `backgroundColor` và `padding` bằng bao nhiêu?\n\n```jsx\nconst styles = StyleSheet.create({\n  box: { backgroundColor: 'red', padding: 8 },\n  active: { padding: 16 },\n});\n\n<View style={[styles.box, active && styles.active, { backgroundColor: 'blue' }]} />\n```",
    options: [
      { content: "`blue` và 16" },
      { content: "`red` và 8" },
      { content: "`blue` và 8", correct: true },
      { content: "Báo lỗi, vì mảng style chứa giá trị `false`" },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "medium", type: "single_choice",
    stem: "Người dùng gõ vào ô sau. Điều gì xảy ra?\n\n```jsx\nfunction Search() {\n  const [text, setText] = useState('');\n  return <TextInput value={text} onSubmitEditing={() => console.log(text)} />;\n}\n```",
    options: [
      { content: "Ô giữ chữ vừa gõ, nhưng khi gửi in ra chuỗi rỗng" },
      { content: "Ô giữ chữ vừa gõ, khi gửi in ra đúng chữ đó" },
      { content: "Chữ vừa gõ bị xoá khỏi ô, vì `text` vẫn là chuỗi rỗng", correct: true },
      { content: "Bàn phím không mở được, vì ô ở chế độ chỉ đọc" },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "hard", type: "single_choice",
    stem: "Component sau chạy đúng trên web lẫn mobile khi `count` là 3. Trong bản debug, khi `count` là số 0, React Native cho kết quả gì?\n\n```jsx\nfunction Badge({ count }) {\n  return (\n    <View>\n      {count && <Text>{count} tin mới</Text>}\n    </View>\n  );\n}\n```",
    options: [
      { content: "Báo lỗi về chuỗi nằm ngoài `<Text>`", correct: true },
      { content: "Hiện dòng \"0 tin mới\"" },
      { content: "Hiện số 0, giống như trên web" },
      { content: "Không hiện gì và không có cảnh báo, vì `0` được coi như `false`" },
    ],
  },
  {
    domain: "Core components & styling",
    difficulty: "hard", type: "single_choice",
    stem: "Nút nổi được đặt trong một `View` phủ kín màn hình, nằm trên danh sách. Nút bấm được nhưng danh sách bên dưới không cuộn được nữa. Cần cả hai cùng hoạt động, thêm gì vào `View` phủ?\n\n```jsx\n<View style={{ flex: 1 }}>\n  <FlatList data={items} renderItem={renderItem} />\n  <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>\n    <FloatingButton onPress={add} />\n  </View>\n</View>\n```",
    options: [
      { content: "`pointerEvents=\"box-only\"`" },
      { content: "`pointerEvents=\"none\"`" },
      { content: "`pointerEvents=\"auto\"`" },
      { content: "`pointerEvents=\"box-none\"`", correct: true },
    ],
  },
  // Flexbox layout
  {
    domain: "Flexbox layout",
    difficulty: "easy", type: "single_choice",
    stem: "Một `<View>` không có style chứa ba `<View>` con cao 50, rộng 50. Ba phần tử con được xếp thế nào?",
    options: [
      { content: "Thành một cột từ trên xuống dưới", correct: true },
      { content: "Chồng lên nhau ở góc trên bên trái" },
      { content: "Thành một hàng ngang từ trái sang phải" },
      { content: "Thành hàng ngang, tự xuống dòng khi hết chỗ" },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "easy", type: "single_choice",
    stem: "Một `View` có `width: 100` chạy trên máy có `PixelRatio.get()` bằng 3. Nó chiếm bao nhiêu pixel vật lý theo chiều ngang?",
    options: [
      { content: "Tuỳ theo chiều rộng màn hình" },
      { content: "33" },
      { content: "100" },
      { content: "300", correct: true },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "easy", type: "single_choice",
    stem: "Màn hình dùng `<View style={{ flex: 1 }}>` với hướng xếp mặc định. Thêm thuộc tính nào để các phần tử con nằm giữa theo chiều ngang mà vẫn bắt đầu từ mép trên?",
    options: [
      { content: "`alignItems: 'center'`", correct: true },
      { content: "`textAlign: 'center'`" },
      { content: "`alignContent: 'center'`" },
      { content: "`justifyContent: 'center'`" },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "medium", type: "single_choice",
    stem: "Phần tử cha cao 700, hướng xếp mặc định. Phần tử con thứ nhất có `height: 90`, con thứ hai có `flex: 1`, con thứ ba có `flex: 2`. Con thứ hai và thứ ba cao khoảng bao nhiêu?",
    options: [
      { content: "203 và 407", correct: true },
      { content: "143 và 467" },
      { content: "233 và 467" },
      { content: "305 và 305" },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "medium", type: "single_choice",
    stem: "`App` là gốc của màn hình. Khối màu xanh hiển thị thế nào?\n\n```jsx\nfunction App() {\n  return (\n    <View style={{ flex: 1 }}>\n      <View>\n        <View style={{ flex: 1, backgroundColor: 'green' }} />\n      </View>\n    </View>\n  );\n}\n```",
    options: [
      { content: "Phủ nửa trên màn hình" },
      { content: "Phủ kín màn hình" },
      { content: "Không nhìn thấy, vì chiều cao bằng 0", correct: true },
      { content: "Không nhìn thấy, vì chiều rộng bằng 0" },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "medium", type: "single_choice",
    stem: "Phần tử cha rộng 320, có `flexDirection: 'row'`, `flexWrap: 'wrap'`, `padding: 10`, `gap: 10`, chứa 5 phần tử con rộng 100. Các phần tử con được xếp thành mấy hàng?",
    options: [
      { content: "1" },
      { content: "3", correct: true },
      { content: "5" },
      { content: "2" },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "hard", type: "single_choice",
    stem: "Phần tử cha có `width: 300` và `flexDirection: 'row'`, chứa hai `<View>` con, mỗi con chỉ đặt `width: 200` và `height: 40`. Hai phần tử con rộng bao nhiêu khi hiển thị trên React Native?",
    options: [
      { content: "150 và 150, vừa khít phần tử cha" },
      { content: "200 và 200, phần tử sau xuống hàng mới" },
      { content: "200 và 100, phần tử sau bị thu lại" },
      { content: "200 và 200, phần dư tràn ra ngoài cha", correct: true },
    ],
  },
  {
    domain: "Flexbox layout",
    difficulty: "hard", type: "multiple_choice",
    stem: "Đoạn văn dài trong hàng sau bị tràn khỏi mép phải màn hình. Chọn các thay đổi làm chữ xuống dòng trong phần chỗ còn lại bên cạnh icon.\n\n```jsx\n<View style={{ flexDirection: 'row' }}>\n  <Icon size={40} />\n  <Text>{longText}</Text>\n</View>\n```",
    options: [
      { content: "Thêm `width: '100%'` vào style của `Text`" },
      { content: "Thêm `flexShrink: 1` vào style của `Text`", correct: true },
      { content: "Thêm `alignItems: 'flex-start'` vào style của `View`" },
      { content: "Thêm `flexWrap: 'wrap'` vào style của `Text`" },
      { content: "Thêm `flex: 1` vào style của `Text`", correct: true },
    ],
  },
  // Lists & rendering performance
  {
    domain: "Lists & rendering performance",
    difficulty: "easy", type: "single_choice",
    stem: "Màn hình hiển thị 5.000 dòng bằng `ScrollView` và `items.map(...)`, mở rất chậm và tốn bộ nhớ. Đổi sang `FlatList` cải thiện được chủ yếu nhờ điều gì?",
    options: [
      { content: "`FlatList` dựng các dòng trên một luồng JavaScript riêng" },
      { content: "`FlatList` lưu kết quả render của mọi dòng xuống bộ nhớ máy" },
      { content: "`FlatList` giữ phần tử của các dòng ở gần vùng nhìn thấy", correct: true },
      { content: "`FlatList` gộp các dòng có nội dung giống nhau thành một phần tử" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "easy", type: "single_choice",
    stem: "Danh sách cho phép xoá, chèn và sắp xếp lại; mỗi dòng có ô nhập ghi chú giữ state riêng. `keyExtractor` nào giúp ghi chú luôn đi đúng dòng?",
    options: [
      { content: "`(item) => String(Math.random())`" },
      { content: "`(item) => item.id`", correct: true },
      { content: "`(item, index) => String(index)`" },
      { content: "`(item, index) => item.name + index`" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "medium", type: "multiple_choice",
    stem: "Màn hình cần một banner ở trên và danh sách dài bên dưới. Bản hiện tại đặt `FlatList` trong `ScrollView` cùng chiều dọc nên mọi dòng bị dựng ngay từ đầu. Chọn các cách sửa giữ được khả năng chỉ dựng những dòng gần vùng nhìn thấy.",
    options: [
      { content: "Bỏ `ScrollView`, truyền banner vào `ListHeaderComponent` của `FlatList`", correct: true },
      { content: "Bỏ `ScrollView`, đặt banner phía trên `FlatList` trong một `View` có `flex: 1`", correct: true },
      { content: "Giữ `ScrollView`, đặt `scrollEnabled={false}` cho `FlatList`" },
      { content: "Giữ `ScrollView`, đặt `nestedScrollEnabled` cho `FlatList`" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "medium", type: "single_choice",
    stem: "Mỗi dòng cao đúng 72, giữa hai dòng có `ItemSeparatorComponent` cao 8, danh sách không có phần đầu. `getItemLayout` nào giúp `scrollToIndex` nhảy đúng vị trí?",
    options: [
      { content: "`(_, i) => ({ length: 80, offset: 72 * i, index: i })`" },
      { content: "`(_, i) => ({ length: 72, offset: 72 * i, index: i })`" },
      { content: "`(_, i) => ({ length: 72, offset: 80 * i + 8, index: i })`" },
      { content: "`(_, i) => ({ length: 72, offset: 80 * i, index: i })`", correct: true },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "medium", type: "single_choice",
    stem: "Khi cuộn nhanh tới cuối, trang 2 đôi khi được tải hai lần và danh sách có dòng trùng. Cách sửa nào đúng chỗ nhất?\n\n```jsx\nconst loadMore = async () => {\n  const next = await fetchPage(page + 1);\n  setItems((old) => [...old, ...next]);\n  setPage((p) => p + 1);\n};\n\n<FlatList data={items} renderItem={renderItem} onEndReached={loadMore} />\n```",
    options: [
      { content: "Bọc `loadMore` trong `useCallback` với mảng phụ thuộc rỗng" },
      { content: "Giảm `onEndReachedThreshold` về 0 để sự kiện đến trễ hơn" },
      { content: "Bỏ qua lời gọi `loadMore` mới khi lượt tải trước chưa xong", correct: true },
      { content: "Dùng chỉ số dòng làm `key` để các dòng trùng không báo lỗi" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "hard", type: "multiple_choice",
    stem: "Nhấn một nút làm luồng JavaScript chạy một vòng lặp tính toán liên tục trong 2 giây. Chọn những thứ vẫn diễn ra bình thường trong 2 giây đó.",
    options: [
      { content: "Vòng quay của `ActivityIndicator` đang hiển thị", correct: true },
      { content: "Đồng hồ đếm giây cập nhật bằng `setInterval`" },
      { content: "Hoạt ảnh `Animated` đã chạy từ trước với `useNativeDriver: true`", correct: true },
      { content: "Cuộn một `ScrollView` có nội dung đã dựng xong", correct: true },
      { content: "Nút khác đổi màu bằng `setState` khi được nhấn" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "hard", type: "single_choice",
    stem: "Màn hình hiện đủ 5 dòng (id từ 1 đến 5), không dùng React Compiler và không bật `StrictMode`. Sau lần render đầu, người dùng nhấn dòng 2 rồi nhấn dòng 4. Thân hàm `Row` chạy thêm tổng cộng bao nhiêu lần?\n\n```jsx\nconst Row = memo(function Row({ item, selected, onPress }) {\n  return <Pressable onPress={() => onPress(item.id)}><Text>{item.name}{selected ? ' ✓' : ''}</Text></Pressable>;\n});\n\nfunction Screen({ items }) {\n  const [sel, setSel] = useState(null);\n  const onPress = useCallback((id) => setSel(id), []);\n  return items.map((item) => (\n    <Row key={item.id} item={item} selected={item.id === sel} onPress={onPress} />\n  ));\n}\n```",
    options: [
      { content: "2" },
      { content: "3", correct: true },
      { content: "10" },
      { content: "4" },
    ],
  },
  {
    domain: "Lists & rendering performance",
    difficulty: "hard", type: "multiple_choice",
    stem: "Danh sách có 300 dòng, mỗi dòng hiện một ảnh 60 × 60 nhưng API trả ảnh gốc 4000 × 3000. Cuộn được vài chục dòng thì app Android bị hệ thống đóng vì hết bộ nhớ. Chọn các thay đổi làm giảm bộ nhớ tại cùng một thời điểm.",
    options: [
      { content: "Yêu cầu server trả ảnh thu nhỏ khoảng 180 × 180 cho danh sách", correct: true },
      { content: "Nén ảnh gốc mạnh hơn để dung lượng file giảm một nửa, giữ nguyên 4000 × 3000" },
      { content: "Giảm `windowSize` để ít dòng ngoài vùng nhìn thấy được giữ lại hơn", correct: true },
      { content: "Tăng `initialNumToRender` để ảnh được tải sớm hơn" },
    ],
  },
  // Navigation & app lifecycle
  {
    domain: "Navigation & app lifecycle",
    difficulty: "easy", type: "single_choice",
    stem: "Màn hình danh sách gọi `navigation.navigate('Detail', { id: 5 })`. Trong component `Detail({ navigation, route })`, đọc `id` bằng cách nào?",
    options: [
      { content: "`navigation.params.id`" },
      { content: "`route.id`" },
      { content: "`route.params.id`", correct: true },
      { content: "`navigation.getState().id`" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "easy", type: "single_choice",
    stem: "Người dùng chuyển sang app khác vài phút rồi quay lại, màn hình đang mở vẫn là màn hình cũ. Muốn tải lại dữ liệu đúng lúc họ quay lại thì dựa vào đâu?",
    options: [
      { content: "Sự kiện `focus` của màn hình trong React Navigation" },
      { content: "Sự kiện `url` của `Linking`, khi app được mở lại" },
      { content: "Sự kiện `change` của `AppState`, khi trạng thái thành `active`", correct: true },
      { content: "`useEffect` với mảng phụ thuộc rỗng trong màn hình đó" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "medium", type: "single_choice",
    stem: "App dùng React Navigation 7. Từ màn hình `List` mở `Edit` bằng `navigation.navigate('Edit')`, sửa xong thì `goBack()`. `List` vẫn hiện dữ liệu cũ. Đặt lời gọi tải dữ liệu ở đâu trong `List` để luôn mới khi quay lại?",
    options: [
      { content: "Trong `useFocusEffect` với callback bọc bằng `useCallback`", correct: true },
      { content: "Trong `useEffect` với mảng phụ thuộc rỗng" },
      { content: "Trong hàm dọn dẹp của `useEffect` với mảng phụ thuộc rỗng" },
      { content: "Trong `useMemo` với phụ thuộc là `navigation`" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "medium", type: "single_choice",
    stem: "Đang ở màn hình `Product` với `{ id: 1 }`, người dùng nhấn một sản phẩm liên quan. Cần mở sản phẩm 2 sao cho nút Back quay về sản phẩm 1. Gọi gì?",
    options: [
      { content: "`navigation.setParams({ id: 2 })`" },
      { content: "`navigation.replace('Product', { id: 2 })`" },
      { content: "`navigation.navigate('Product', { id: 2 })`" },
      { content: "`navigation.push('Product', { id: 2 })`", correct: true },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "medium", type: "multiple_choice",
    stem: "Stack được khai báo như sau, `user` lấy từ context. Người dùng đang ở `Login` và đăng nhập thành công nên `user` có giá trị. Chọn các nhận định đúng.\n\n```jsx\n<Stack.Navigator>\n  {user ? (\n    <Stack.Screen name=\"Home\" component={Home} />\n  ) : (\n    <Stack.Screen name=\"Login\" component={Login} />\n  )}\n</Stack.Navigator>\n```",
    options: [
      { content: "`Home` hiện ra dù code đăng nhập không gọi `navigation.navigate('Home')`", correct: true },
      { content: "`Home` đã được mount từ trước, ẩn phía sau màn hình `Login`" },
      { content: "Nhấn Back ở `Home` không đưa người dùng trở lại `Login`", correct: true },
      { content: "`Login` vẫn mount cho tới khi code gọi `navigation.replace('Home')`" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "hard", type: "single_choice",
    stem: "App dùng React Navigation 7 với cấu hình mặc định. Stack đang là `[A, B]`, người dùng đứng ở `B`. `A` có `useEffect` chạy `setInterval` gọi API mỗi giây và dọn dẹp bằng `clearInterval`. Thao tác nào làm các lời gọi API từ `A` dừng lại?",
    options: [
      { content: "`navigation.replace('C')`" },
      { content: "`navigation.reset({ index: 0, routes: [{ name: 'C' }] })`", correct: true },
      { content: "`navigation.goBack()`" },
      { content: "`navigation.push('C')`" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "hard", type: "single_choice",
    stem: "Trên Android, `Parent` đăng ký listener trước, `Child` đăng ký sau. Nhấn nút Back một lần thì console in gì?\n\n```js\nBackHandler.addEventListener('hardwareBackPress', () => { console.log('cha'); return true; });\nBackHandler.addEventListener('hardwareBackPress', () => { console.log('con'); return false; });\n```",
    options: [
      { content: "con, cha", correct: true },
      { content: "con" },
      { content: "cha" },
      { content: "cha, con" },
    ],
  },
  {
    domain: "Navigation & app lifecycle",
    difficulty: "hard", type: "single_choice",
    stem: "Nhấn liên kết `myapp://order/7` khi app đang chạy nền thì mở đúng đơn hàng 7. Khi app đã bị tắt hẳn, cùng liên kết đó mở app nhưng chỉ dừng ở trang chủ. App tự xử lý liên kết bằng `Linking.addEventListener('url', …)` trong `useEffect`. Nguyên nhân hợp lý nhất là gì?",
    options: [
      { content: "Scheme `myapp` chưa được khai báo trong cấu hình native" },
      { content: "Listener bị gỡ khi app chuyển sang chạy nền" },
      { content: "Hệ điều hành bỏ phần `order/7` khi app chưa chạy" },
      { content: "App chưa đọc `Linking.getInitialURL()` lúc khởi động", correct: true },
    ],
  },
  // Platform, storage & release
  {
    domain: "Platform, storage & release",
    difficulty: "easy", type: "single_choice",
    stem: "Trên Android, `Platform.select({ ios: 12, default: 8 })` trả về gì?",
    options: [
      { content: "8", correct: true },
      { content: "12" },
      { content: "`undefined`" },
      { content: "`{ default: 8 }`" },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```js\nawait AsyncStorage.setItem('user', JSON.stringify({ name: 'An' }));\nconst user = await AsyncStorage.getItem('user');\nconsole.log(user.name);\n```",
    options: [
      { content: "An" },
      { content: "null" },
      { content: "undefined", correct: true },
      { content: "\"An\"" },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn những dữ liệu nên để trong Keychain (iOS) / Keystore (Android) thay vì `AsyncStorage`.",
    options: [
      { content: "Danh mục sản phẩm tải về để xem khi mất mạng" },
      { content: "Khoá dùng để giải mã cơ sở dữ liệu cục bộ", correct: true },
      { content: "Refresh token của phiên đăng nhập", correct: true },
      { content: "Lựa chọn giao diện sáng hoặc tối" },
      { content: "Khoá API riêng do người dùng tự nhập", correct: true },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "medium", type: "single_choice",
    stem: "Server phát triển chạy ở cổng 4000 trên máy tính. App trong Android Emulator (cấu hình mặc định, không dùng `adb reverse`) gọi `http://localhost:4000` thì báo lỗi mạng. Đổi địa chỉ thành gì?",
    options: [
      { content: "`http://10.0.2.2:4000`", correct: true },
      { content: "`http://0.0.0.0:4000`" },
      { content: "`http://127.0.0.1:4000`" },
      { content: "`https://localhost:4000`" },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "medium", type: "multiple_choice",
    stem: "App đã lên store và có cơ chế cập nhật OTA thay được bundle JavaScript cùng asset. Chọn các thay đổi phát hành được qua OTA mà không cần bản cài mới.",
    options: [
      { content: "Thêm một ảnh PNG dùng qua `require('./banner.png')`", correct: true },
      { content: "Thêm thư viện quét mã vạch có native module" },
      { content: "Sửa công thức tính tổng tiền trong một hàm JavaScript", correct: true },
      { content: "Thêm quyền dùng camera vào `AndroidManifest.xml`" },
      { content: "Đổi màu nút trong `StyleSheet`", correct: true },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "hard", type: "single_choice",
    stem: "Trên Android, nút \"Chụp ảnh\" gọi `PermissionsAndroid.request(CAMERA)`. Phần lớn người dùng cấp quyền và chụp được bình thường, nhưng một số người báo nhấn nút nhiều lần mà không thấy hộp thoại nào, và kết quả trả về luôn là `never_ask_again`. Nên xử lý thế nào khi nhận kết quả đó?",
    options: [
      { content: "Gọi lại `PermissionsAndroid.request` sau vài giây chờ" },
      { content: "Giải thích lý do và mở trang cài đặt của app bằng `Linking.openSettings()`", correct: true },
      { content: "Gọi `PermissionsAndroid.check` trước rồi mới gọi `request`" },
      { content: "Khai báo thêm quyền `CAMERA` trong `AndroidManifest.xml` rồi phát hành lại" },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "hard", type: "single_choice",
    stem: "App cần gọi API của cổng thanh toán bằng một khoá bí mật dùng chung cho mọi người dùng. Cách nào giữ được khoá khỏi người cài app?",
    options: [
      { content: "Tải khoá từ server lúc mở app lần đầu rồi cất vào Keychain hoặc Keystore" },
      { content: "Để khoá trong biến môi trường lúc build, rồi biên dịch bundle sang Hermes bytecode" },
      { content: "Để khoá trên server của mình, app gọi server và server gọi cổng thanh toán", correct: true },
      { content: "Mã hoá khoá bằng AES trong bundle và giải mã ngay trước khi gọi" },
    ],
  },
  {
    domain: "Platform, storage & release",
    difficulty: "hard", type: "single_choice",
    stem: "Cùng một máy Android, bản debug gọi được `http://api.noibo.vn/orders`, còn bản release báo `Network request failed`. Các lời gọi tới địa chỉ `https://` khác trong bản release vẫn chạy. Dự án dùng cấu hình mạng mặc định của template. Nguyên nhân hợp lý nhất là gì?",
    options: [
      { content: "Server chưa cho phép CORS với origin của bản release" },
      { content: "Bản release không cho phép HTTP không mã hoá", correct: true },
      { content: "Bản release thiếu quyền `INTERNET` trong manifest" },
      { content: "Bản release vẫn tìm Metro để tải bundle JavaScript" },
    ],
  },
];
