// Khái niệm CNTT dùng để mở rộng câu tìm. Mỗi dòng một khái niệm, các cách gọi cách nhau bởi "|".
// Cách gọi có "?" chỉ mở rộng một chiều: gõ nó thì tìm thêm các cách gọi khác, nhưng gõ cách khác không kéo nó vào,
// vì nó trùng chữ thường ("ai" tiếng Việt là "người nào", "ts" là "tiến sĩ", "it" tiếng Anh là "nó").
export const IT_CONCEPTS = `
trí tuệ nhân tạo | artificial intelligence | ?ai
học máy | machine learning | ml
học sâu | deep learning | ?dl
mạng nơ-ron | mạng thần kinh nhân tạo | neural network | neural networks
xử lý ngôn ngữ tự nhiên | natural language processing | nlp
thị giác máy tính | computer vision | ?cv
mô hình ngôn ngữ lớn | large language model | large language models | llm | llms
ai tạo sinh | trí tuệ nhân tạo tạo sinh | generative ai | genai | gen ai
tác nhân ai | ai agent | ai agents | agentic ai
sinh tăng cường truy xuất | tối ưu hóa tăng cường truy xuất | retrieval augmented generation | rag
kỹ thuật tạo lệnh | kỹ thuật prompt | prompt engineering
học tăng cường | reinforcement learning | ?rl
học có giám sát | supervised learning
học không giám sát | unsupervised learning
khoa học dữ liệu | data science
phân tích dữ liệu | data analysis | data analytics
kỹ thuật dữ liệu | data engineering
dữ liệu lớn | big data
kho dữ liệu | data warehouse | data warehousing
trực quan hóa dữ liệu | data visualization | data visualisation
khai phá dữ liệu | data mining
xác suất thống kê | probability and statistics | xstk
dữ liệu | data
mô hình | model | models
mlops | ml ops

lập trình | programming | coding
ngôn ngữ lập trình | programming language | programming languages
nhập môn lập trình | lập trình căn bản | introduction to programming | programming fundamentals
lập trình viên | developer | developers | programmer | programmers
kỹ sư phần mềm | software engineer | software developer
lập trình hướng đối tượng | object oriented programming | oop
cấu trúc dữ liệu và giải thuật | cấu trúc dữ liệu và thuật toán | data structures and algorithms | dsa | ctdl gt | ctdlgt
cấu trúc dữ liệu | data structure | data structures | ctdl
giải thuật | thuật toán | algorithm | algorithms
lập trình hàm | functional programming
lập trình bất đồng bộ | asynchronous programming | async await
lập trình song song | lập trình đồng thời | parallel programming | concurrency | concurrent programming
mẫu thiết kế | design pattern | design patterns
nguyên lý solid | solid principles
mã sạch | clean code
gỡ lỗi | debug | debugging
biểu thức chính quy | regular expression | regular expressions | regex | regexp
toán rời rạc | discrete mathematics | discrete math | trr
cơ bản | căn bản | basic | basics | fundamentals
nâng cao | advanced
người mới bắt đầu | cho người mới | beginner | beginners | newbie
thực chiến | thực hành | practical | hands on | in practice
dự án | project | projects
phần mềm | software
ứng dụng | application | applications | app | apps
máy chủ | server | servers
trình duyệt | browser | browsers
bộ nhớ đệm | cache | caching
hiệu năng | performance
tối ưu hóa | tối ưu | optimization | optimisation
triển khai | deployment | deploy
thiết kế | design
kiến trúc | architecture
hệ thống | system | systems
bảo mật | security
phỏng vấn | interview | interviews
chứng chỉ | certification | certifications | certificate
mã nguồn mở | open source

kỹ thuật phần mềm | software engineering | ktpm
kiến trúc phần mềm | software architecture
thiết kế hệ thống | system design
phân tích thiết kế hệ thống | system analysis and design | pttkht
vi dịch vụ | kiến trúc vi dịch vụ | microservice | microservices
kiến trúc nguyên khối | monolith | monolithic
kiến trúc hướng sự kiện | event driven architecture | event driven
hàng đợi thông điệp | message queue | message broker
quản lý phiên bản | kiểm soát phiên bản | version control | source control | ?vcs
phát triển linh hoạt | agile | scrum
quản lý dự án | project management | ?pm
phân tích nghiệp vụ | business analysis | business analyst | ?ba
đảm bảo chất lượng | quality assurance | ?qa
kiểm thử phần mềm | kiểm thử | software testing | testing | tester
kiểm thử tự động | kiểm tra tự động hóa | tự động hóa kiểm thử | automation testing | test automation | automated testing
kiểm thử đơn vị | unit test | unit tests | unit testing
kiểm thử tích hợp | integration test | integration testing
kiểm thử đầu cuối | end to end testing | end to end | e2e
kiểm thử hiệu năng | kiểm thử tải | performance testing | load testing
kiểm thử api | api testing
phát triển hướng kiểm thử | test driven development | tdd

phát triển web | lập trình web | web development | web developer | web dev
giao diện người dùng | user interface | ui
trải nghiệm người dùng | user experience | ux
front end | frontend
back end | backend
full stack | fullstack
giao diện lập trình ứng dụng | application programming interface | api | apis
rest api | restful api | restful | ?rest
graphql | graph ql
websocket | websockets | web socket
khả năng truy cập web | web accessibility | accessibility | a11y
tối ưu hóa công cụ tìm kiếm | search engine optimization | seo
ứng dụng trang đơn | single page application | ?spa
kết xuất phía máy chủ | server side rendering | ?ssr
ứng dụng web tiến bộ | progressive web app | pwa
thiết kế đáp ứng | responsive design | responsive web design
html | html5
css | css3
sass | scss
tailwind css | tailwindcss | tailwind
webassembly | wasm

javascript | js | ecmascript | ?es6
typescript | ?ts
python | python3 | ?py
golang | go lang | ?go
c# | csharp | c sharp
c++ | cpp | c plus plus
dotnet | net framework | net core | asp.net | asp.net core | ?net
ruby on rails | rails | ror
sql | structured query language
pl/sql | plsql
nosql | no sql
postgresql | postgres | psql
mysql | my sql
mongodb | mongo
sql server | mssql | microsoft sql server
oracle database | oracle db
elasticsearch | elastic search
cơ sở dữ liệu | database | databases | csdl | ?db
hệ quản trị cơ sở dữ liệu | database management system | dbms | hqtcsdl
thiết kế cơ sở dữ liệu | database design
orm | object relational mapping
react | reactjs | react js
vue | vuejs | vue js
angular | angularjs
nextjs | next js
nuxt | nuxtjs
nodejs | node js | ?node
expressjs | express js | ?express
nestjs | nest js
fastapi | fast api
spring boot | springboot
spring framework | ?spring
swiftui | swift ui
unity | unity3d | unity 3d
unreal engine | unreal | ue5 | ue4
tensorflow | tensor flow
pytorch | py torch
scikit learn | sklearn
langchain | lang chain
opencv | open cv
hugging face | huggingface
openai | open ai
chatgpt | chat gpt
powershell | power shell

devops | dev ops | phát triển và vận hành
tích hợp liên tục | continuous integration | ?ci
triển khai liên tục | chuyển giao liên tục | continuous delivery | continuous deployment | ?cd
ci cd | cicd
docker | container | containers | containerization | container hóa
kubernetes | k8s | kube
hạ tầng dưới dạng mã | infrastructure as code | iac
điện toán đám mây | đám mây | cloud computing | cloud
amazon web services | amazon aws | aws
google cloud | google cloud platform | gcp
microsoft azure | azure
không máy chủ | serverless
máy ảo | virtual machine | virtual machines | ?vm
ảo hóa | virtualization
cân bằng tải | load balancing | load balancer
mạng phân phối nội dung | content delivery network | cdn
giám sát hệ thống | monitoring | observability
kỹ sư độ tin cậy | site reliability engineering | sre
quản trị linux | linux administration
quản trị hệ thống | system administration | sysadmin
shell scripting | bash scripting | shell script | lập trình shell | bash
hệ điều hành | operating system | operating systems | hđh | ?os
mạng máy tính | computer network | computer networks | networking | mmt

an ninh mạng | an ninh không gian mạng | cybersecurity | cyber security
bảo mật thông tin | an toàn thông tin | information security | infosec | attt
tấn công có đạo đức | hacker mũ trắng | ethical hacking | ethical hacker
kiểm thử xâm nhập | penetration testing | pentest | pentesting | pen test
bảo mật web | web security | owasp
mật mã học | mã hóa | cryptography | encryption
xác thực | authentication | ?auth
phân quyền | authorization
bảo mật mạng | network security
ứng phó sự cố | incident response
pháp chứng số | digital forensics | forensics

phát triển ứng dụng di động | phát triển ứng dụng mobile | lập trình di động | lập trình mobile | ứng dụng di động | mobile development | mobile app development | mobile app
phát triển android | lập trình android | android development
phát triển ios | lập trình ios | ios development

phát triển trò chơi | phát triển game | lập trình game | làm game | game development | game dev | gamedev
thiết kế trò chơi | thiết kế game | game design
đồ họa máy tính | computer graphics
dựng mô hình 3d | mô hình 3d | 3d modeling | 3d modelling
hoạt hình 3d | 3d animation
thực tế ảo | virtual reality | ?vr
thực tế tăng cường | augmented reality | ?ar

hệ thống nhúng | lập trình nhúng | embedded system | embedded systems | embedded programming
vi điều khiển | microcontroller | microcontrollers | ?mcu
internet vạn vật | internet of things | iot
điện tử | electronics
thiết kế bảng mạch in | pcb design | ?pcb
thiết bị điều khiển lập trình được | programmable logic controller | plc
kiến trúc máy tính | computer architecture

thiết kế đồ họa | graphic design
thiết kế giao diện người dùng | thiết kế giao diện | thiết kế ui | ui design
thiết kế trải nghiệm người dùng | thiết kế ux | ux design
nghiên cứu người dùng | user research | ux research
tư duy thiết kế | design thinking
thiết kế sản phẩm | product design

tự động hóa quy trình bằng robot | robotic process automation | rpa
không cần lập trình | ít mã | no code | nocode | low code | lowcode
chuỗi khối | blockchain | block chain
tiền mã hóa | tiền điện tử | cryptocurrency | crypto
hợp đồng thông minh | smart contract | smart contracts
công nghệ thông tin | information technology | cntt | ?it
hệ thống thông tin | information system | information systems | httt
thương mại điện tử | e commerce | ecommerce
quản lý quan hệ khách hàng | customer relationship management | crm
hoạch định nguồn lực doanh nghiệp | enterprise resource planning | erp

aws certified solutions architect | solutions architect associate | saa c03 | saa
aws certified cloud practitioner | cloud practitioner | clf c02
certified kubernetes application developer | ckad
certified kubernetes administrator | cka
cisco certified network associate | ccna
istqb | ctfl | istqb ctfl
comptia security+ | security+
comptia network+ | network+
comptia a+ | a+
`;
