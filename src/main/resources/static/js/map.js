const vworldLayer = new ol.layer.Tile({
    source: new ol.source.XYZ({
        url:
            `https://api.vworld.kr/req/wmts/1.0.0/${VWORLD_KEY}/Base/{z}/{y}/{x}.png`
    })
});

// ============================
// 2. 마커 Source / Layer
// ============================
const markerSource = new ol.source.Vector();

const markerLayer = new ol.layer.Vector({
    source: markerSource
});

// ============================
// 3. 지도 생성
// ============================
const map = new ol.Map({
    target: 'map',
    layers: [vworldLayer, markerLayer],
    view: new ol.View({
        center: ol.proj.fromLonLat([126.9780, 37.5665]), // 서울시청
        zoom: 12
    })
});

// ============================
// 4. 마커 스타일 (이미지)
// ============================
const iconStyle = new ol.style.Style({
    image: new ol.style.Icon({
        src: '/img/marker.png',
        scale: 0.8,
        anchor: [0.5, 1]
    })
});

// ============================
// 5. 지정 좌표 마커 찍기
// ============================
function addMarker(lon, lat) {
    const marker = new ol.Feature({
        geometry: new ol.geom.Point(
            ol.proj.fromLonLat([lon, lat])
        )
    });

    marker.setStyle(iconStyle);
    markerSource.addFeature(marker);
}



// 7. 지도 클릭 시 마커 생성
map.on('click', function (evt) {
    const coord = ol.proj.toLonLat(evt.coordinate);
    addMarker(coord[0], coord[1]);
    console.log('클릭 좌표:', coord)
});

fetch('/api/points')
    .then(res => res.json())
    .then(data => {
        data.forEach(coord => {
            addMarker(coord[0], coord[1]);
        });
    });

// 로고 새로 고침
const logo = document.getElementById('logo');

logo.addEventListener('click', () => {

    // 1. 마커 초기 상태
    location.reload();

    // 2. 사이드바 초기 상태로
    sidebar.classList.remove('expanded');
    toggleBtn.innerText = '▶';

    // 3. 지도 초기 위치로 이동
    map.getView().setCenter(
        ol.proj.fromLonLat([126.9780, 37.5665])
    );
    map.getView().setZoom(12);

    // 4. 메뉴 콘텐츠 초기화 (선택)
    menuContent.innerHTML = '<p>메뉴를 선택하세요.</p>';

    // 5. 지도 리사이즈
    setTimeout(() => {
        map.updateSize();
    }, 300);
});


const sidePanel = document.getElementById('sidePanel');
const panelContent = document.getElementById('panelContent');
const menuItems = document.querySelectorAll('.menu-item');
const toggleBtn = document.getElementById('toggleBtn');

menuItems.forEach(item => {
    item.addEventListener('click', () => {
        const type = item.dataset.menu;

        // 아이콘 선택 처리
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // 패널 열기
        sidePanel.classList.add('open');
        toggleBtn.innerText = '◀';

        // 메뉴별 콘텐츠
        if (type === 'marker') {
            panelContent.innerHTML = `
        <h3>마커 관리</h3>
        <p>지도에 마커를 추가/삭제합니다.</p>
      `;
        }

        if (type === 'search') {
            panelContent.innerHTML = `
        <h3>위치 검색</h3>
        <input placeholder="주소 입력">
      `;
        }

        if (type === 'layer') {
            panelContent.innerHTML = `
        <h3>레이어 설정</h3>
        <label><input type="checkbox" checked> 마커</label>
      `;
        }

        // 지도 리사이즈
        setTimeout(() =>
            map.updateSize(), //사이드바 열릴 때 지도 깨짐 방지용 필수 코드
            300);
    });
});

// 토글 버튼
toggleBtn.addEventListener('click', () => {
    sidePanel.classList.toggle('open');
    toggleBtn.innerText = sidePanel.classList.contains('open') ? '◀' : '▶';
    setTimeout(() => map.updateSize(), 300);
});
