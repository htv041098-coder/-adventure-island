const EXPEDITION = {
  crash: {
    name: ['1 · Vụ rơi trên đảo', '1 · The Crash'], theme: 'beach', width: 48, map: [13, 69],
    intro: ['Bạn tỉnh dậy bên xác máy bay. Trong bụi cây có tiếng chân.', 'You wake beside the wreck. Something moves in the bushes.'],
    goal: ['Tìm ba lô, nước và dò radio.', 'Find the pack, water and radio.'],
    bonus: ['Tìm túi sơ cứu trên gò đá.', 'Find the medkit on the ledge.'],
    platforms: [[14, 11, 5], [22, 10, 5]], climbs: [[16, 11, 2]], gaps: [[27, 2]],
    props: [['tent', 5, 13, 62, 38], ['gate-closed', 3, 13, 33, 28]],
    enemies: [['hopper', 11, { shape: 'stego', hp: 2 }], ['hopper', 20, { shape: 'stego', hp: 2 }]],
    items: [['spear', 19], ['fruit', 24], ['heart', 32]],
    points: [
      { id: 'pack', at: [8], art: 'pack', weapon: 'saber', label: ['Ba lô', 'Pack'],
        line: ['Ba lô của bạn. Bên trong còn một con dao và sơ đồ bay.', 'Your pack. Someone left a knife and the flight map inside.'] },
      { id: 'water', at: [21], art: 'bottle', label: ['Bình nước sạch', 'Drinking water'],
        line: ['Bạn đổ đầy bình nước. Giờ phải tìm cách gọi người.', 'You fill your flask. Now find a way to call for help.'] },
      { id: 'medkit', at: [17, 10], art: 'medkit', bonus: true, label: ['Túi sơ cứu', 'Medkit'],
        line: ['Sơ cứu xong. Có thể tiếp tục.', 'Patched up. You can keep moving.'] },
      { id: 'signal', at: [40], art: 'radio', needs: ['pack', 'water'], label: ['Dò radio', 'Tune the radio'],
        line: ['Linh qua radio: “Cứu tôi! Rừng phía Bắc… đừng đi theo tiếng gầm.”', 'Linh on the radio: “Help! North forest… stay away from the roars.”'] }
    ],
    events: [
      { id: 'wreck-noise', tile: 25, sound: 'stomp', enemies: [['ripper', 34, { hp: 3 }]],
        line: ['Kim loại rơi sau lưng. Một con săn mồi quay đầu về phía bạn.', 'Metal crashes behind you. A predator turns toward you.'] }
    ],
    exits: [[45, 'hunt', 3, 'signal']]
  },
  hunt: {
    name: ['2 · Khu rừng săn mồi', '2 · Predator Forest'], theme: 'jungle', width: 61, map: [29, 44],
    intro: ['Theo tín hiệu của Linh, bạn vào rừng phía Bắc. Radio đột ngột im bặt.', 'Linh’s signal leads north. Then the radio goes silent.'],
    goal: ['Theo dấu chân và tìm Linh ở cuối rừng.', 'Follow the tracks and find Linh at the far end.'],
    bonus: ['Tìm bộ đàm phụ trên tán cây.', 'Find the spare radio in the canopy.'],
    platforms: [[13, 11, 5], [23, 9, 5], [35, 10, 6]], climbs: [[25, 9, 4], [38, 10, 3]],
    gaps: [[29, 3], [47, 2]],
    enemies: [['ripper', 18], ['hopper', 22, { shape: 'stego' }], ['scarab', 37], ['ripper', 50]],
    items: [['green', 16, 10], ['basket', 28], ['heart', 43]],
    sceneActors: [{ sprite: 'traveler', col: 55, scale: .66, until: 'abduction' },
      { sprite: 'traveler', col: 56, scale: .68, until: 'abduction' }],
    points: [
      { id: 'tracks', at: [11], art: 'tracks', label: ['Dấu chân lớn', 'Huge tracks'],
        line: ['Dấu chân đè lên vệt giày của Linh. Cả hai dẫn sâu vào rừng.', 'Huge tracks cross Linh’s bootprints. Both lead deeper into the forest.'] },
      { id: 'backup-radio', at: [27, 8], art: 'radio', bonus: true, label: ['Bộ đàm phụ', 'Spare radio'],
        line: ['Bộ đàm bắt được một kênh nội bộ của phòng thí nghiệm.', 'The spare radio picks up the lab’s internal channel.'] },
      { id: 'abduction', at: [54], art: 'traveler', needs: ['tracks'], label: ['Tiếp cận Linh', 'Reach Linh'],
        line: ['Linh: “Đừng xuống đây!” Hai người đeo mặt nạ kéo cô qua cửa phòng thí nghiệm.', 'Linh: “Stay back!” Two masked figures drag her through the lab door.'] }
    ],
    events: [
      { id: 'forest-chase', tile: 34, sound: 'roar', enemies: [['ripper', 30], ['ripper', 40]],
        line: ['Cành cây gãy phía sau. Hai con săn mồi lao ra!', 'Branches snap behind you. Two predators rush out!'] }
    ],
    exits: [[58, 'lab', 3, 'abduction']]
  },
  lab: {
    name: ['3 · Phòng thí nghiệm bỏ hoang', '3 · Abandoned Lab'], theme: 'castle', width: 60, map: [55, 23],
    intro: ['Cánh cửa đóng sau lưng nhóm bắt cóc. Bạn chui vào qua lối bảo trì.', 'The kidnappers seal the entrance. You slip in through maintenance.'],
    goal: ['Tìm chìa khóa, bật điện và mở buồng giam của Linh.', 'Find the key, restore power and free Linh.'],
    bonus: ['Đọc hồ sơ hồi sinh trên tầng bảo trì.', 'Read the revival file on the maintenance level.'],
    platforms: [[10, 11, 7], [25, 9, 6], [37, 10, 6]], climbs: [[13, 11, 2], [27, 9, 4]],
    gaps: [[31, 2]], enemies: [['spitter', 17], ['scarab', 27], ['ripper', 42], ['spitter', 48]],
    items: [['bow', 7], ['basket', 35], ['heart', 47]],
    props: [['gate-closed', 50, 13, 24, 34], ['gate-open', 22, 13, 26, 40]],
    sceneActors: [{ sprite: 'forge', col: 54, scale: .96, only: 'power', clip: 'windup' }],
    points: [
      { id: 'badge', at: [14, 10], art: 'key', label: ['Chìa khóa tủ điện', 'Power panel key'],
        line: ['Chìa khóa của kỹ thuật viên. Dùng để mở tủ điện.', 'A technician’s key. It unlocks the power panel.'] },
      { id: 'power', at: [23], art: 'panel', needs: ['badge'], label: ['Khôi phục điện', 'Restore power'],
        enemies: [['spitter', 33]],
        line: ['Điện đã lên. Từ ống thông gió vang lên tiếng cào.', 'Power is back. Claws rattle inside the vent.'] },
      { id: 'research-file', at: [29, 8], art: 'file', bonus: true, label: ['Hồ sơ hồi sinh', 'Revival file'],
        line: ['Hồ sơ: “Mẫu vật được tái tạo từ phôi. Chúng phản ứng với xung điều khiển.”', 'File: “Specimens were grown from embryos. They respond to control pulses.”'] },
      { id: 'linh', at: [52], art: 'traveler', needs: ['power'], sound: 'roar', label: ['Giải cứu Linh', 'Free Linh'],
        line: ['Linh: “Họ hồi sinh lũ khủng long ở đây. Điện vừa đánh thức con khổng lồ. Lấy lõi ở đầm để mở cổng thoát!”', 'Linh: “They grew the dinosaurs here. Power woke the giant. Get the swamp core to open the escape gate!”'] }
    ],
    exits: [[57, 'marsh', 3, 'linh']]
  },
  marsh: {
    name: ['4 · Đầm lầy tử thần', '4 · Deadwater Marsh'], theme: 'reef', width: 65, map: [82, 28],
    intro: ['Linh dẫn bạn xuống đầm. Từ dưới sàn thép, con khổng lồ đã bắt đầu cựa mình.', 'Linh leads you into the marsh. Beneath the steel deck, the giant is already stirring.'],
    goal: ['Tìm cầu chì và cuộn dây, rồi rút lõi năng lượng.', 'Find the fuse and coil, then extract the power core.'],
    bonus: ['Kiểm tra bè cứu hộ bị bỏ lại.', 'Check the abandoned rescue raft.'],
    haze: '#122d3590', water: [[10, 10, 13, 3], [29, 9, 14, 4], [49, 11, 7, 2]],
    platforms: [[8, 10, 5], [21, 10, 5], [39, 9, 5]], climbs: [[22, 10, 3], [40, 9, 4]],
    enemies: [['croc', 14], ['fish', 18], ['ray', 33], ['croc', 38], ['spitter', 54]],
    items: [['aqua', 7], ['heart', 26], ['basket', 45]],
    boss: ['forge', 46], bossName: ['Kẻ Khổng Lồ Dưới Đầm', 'The Marsh Giant'],
    points: [
      { id: 'fuse', at: [17, 12], art: 'fuse', label: ['Cầu chì', 'Fuse'],
        line: ['Cầu chì còn nguyên. Cuộn dây nằm bên kia vùng nước đục.', 'The fuse is intact. The coil is beyond the murky pool.'] },
      { id: 'raft', at: [24, 9], art: 'raft', bonus: true, label: ['Bè cứu hộ', 'Rescue raft'],
        line: ['Bè thủng đáy. Trên ghế có bản đồ đến căn cứ trung tâm.', 'The raft is punctured. A map on the seat marks the central base.'] },
      { id: 'coil', at: [41, 8], art: 'coil', label: ['Cuộn dây', 'Coil'],
        line: ['Đủ linh kiện. Lõi nằm ở trạm bên kia con khổng lồ.', 'You have both parts. The core is past the giant.'] },
      { id: 'core', at: [58], art: 'core', needs: ['fuse', 'coil'], sound: 'rumble',
        enemies: [['ripper', 55], ['ripper', 60]], label: ['Lấy lõi năng lượng', 'Extract the power core'],
        line: ['Bạn rút lõi. Một tiếng gầm đáp lại từ chân núi. Linh: “Con đầu đàn thức rồi. Chạy tới căn cứ!”', 'You pull the core. A roar echoes from the mountain. Linh: “The alpha is awake. Run for the base!”'] }
    ],
    events: [
      { id: 'marsh-ambush', tile: 33, sound: 'stomp', enemies: [['croc', 34]],
        line: ['Mặt nước lặng đi. Một cái mõm trồi lên sát bên.', 'The water goes still. A snout breaks the surface beside you.'] }
    ],
    exits: [[62, 'base', 3, 'core']]
  },
  base: {
    name: ['5 · Căn cứ trung tâm', '5 · Central Base'], theme: 'castle', width: 64, map: [70, 64],
    intro: ['Lõi mở cửa căn cứ. Linh nghe tiếng người sau vách ngăn.', 'The core opens the base. Linh hears voices behind a bulkhead.'],
    goal: ['Lấy mã máy bay rồi chọn cứu người hoặc đi thẳng.', 'Get the aircraft code, then choose to rescue or leave.'],
    bonus: ['Nghe bản ghi của nhóm điều khiển.', 'Listen to the control team’s recording.'],
    platforms: [[12, 11, 6], [26, 9, 6], [35, 10, 5]], climbs: [[29, 9, 4], [37, 10, 3]],
    gaps: [[19, 2]], enemies: [['spitter', 14], ['ripper', 24], ['scarab', 35], ['spitter', 41], ['ripper', 46]],
    items: [['hammer', 8], ['basket', 23], ['heart', 44]],
    props: [['gate-closed', 52, 13, 26, 38]],
    points: [
      { id: 'control-record', at: [30, 8], art: 'file', bonus: true, label: ['Bản ghi điều khiển', 'Control recording'],
        line: ['Bản ghi: “Đàn săn mồi vẫn nhận lệnh. Đừng tắt bộ phát khi phòng giam còn người.”', 'Recording: “The pack still follows orders. Keep the transmitter on while people are in the cells.”'] },
      { id: 'flight-code', at: [39], art: 'code', needs: ['core'], label: ['Mã khởi động máy bay', 'Aircraft ignition code'],
        line: ['Linh: “Họ vẫn đang điều khiển đàn khủng long. Tôi có mã rồi. Mở khu giam hay chạy thẳng?”', 'Linh: “They’re still controlling the pack. We have the code. Open the cells or go straight out?”'] },
      { id: 'rescue', at: [52], art: 'traveler', crew: 3, needs: ['flight-code'], unless: 'leave', sound: 'rumble',
        label: ['Cứu Linh và nhóm kỹ thuật', 'Evacuate Linh and the technicians'],
        line: ['Nhóm được thả. Còi tự hủy vang lên. Linh: “Chúng tôi theo đường kỹ thuật. Mở đường ở hai trạm!”', 'The group is free. Self-destruct sirens blare. Linh: “We’ll take maintenance. Clear both checkpoints!”'] },
      { id: 'leave', at: [58], art: 'gate-open', needs: ['flight-code'], unless: 'rescue', sound: 'rumble',
        label: ['Rời đi một mình', 'Leave alone'],
        line: ['Bạn chọn lối tắt ra máy bay. Linh ở lại với nhóm kỹ thuật. Còi tự hủy át tiếng radio.', 'You take the aircraft shortcut. Linh stays with the technicians. Self-destruct sirens drown out the radio.'] }
    ],
    exits: [[61, 'escape', 3, 'evacuation-choice']]
  },
  escape: {
    name: ['6 · Cuộc trốn chạy cuối cùng', '6 · The Last Escape'], theme: 'volcano', width: 67, map: [39, 77],
    intro: ['Núi lửa phun trào. Chạy ra đường băng trước khi đồng hồ về 0!', 'The volcano erupts. Reach the runway before time runs out!'],
    rescueIntro: ['Còi tự hủy chìm trong tiếng núi lửa. Đội của Linh đang chờ ở hai trạm tập kết.',
      'The eruption drowns out the self-destruct siren. Linh’s team is counting on you at both checkpoints.'],
    soloIntro: ['Còi tự hủy im bặt. Lối tắt ra máy bay đã mở. Phía sau, radio vẫn gọi tên bạn.',
      'The self-destruct siren cuts out. The aircraft shortcut is open. Behind you, the radio keeps calling.'],
    goal: ['Vượt cầu sập và đến máy bay trước khi hết giờ.', 'Cross the collapsing bridge and reach the aircraft in time.'],
    rescueGoal: ['Dọn hai trạm, đón đội của Linh rồi đến đường băng.', 'Clear both checkpoints, collect Linh’s team, then reach the runway.'],
    bonus: ['Bật đèn hiệu đường băng để gửi vị trí ra biển.', 'Light the beacon to broadcast your runway position.'],
    seconds: 75,
    platforms: [[15, 11, 8], [24, 11, 11], [41, 10, 5], [46, 11, 5], [53, 11, 6]],
    climbs: [[17, 11, 2], [25, 11, 2], [42, 10, 3], [47, 11, 2], [55, 11, 2]],
    lava: [[27, 6], [50, 2]], enemies: [['ripper', 11], ['bat', 13], ['spitter', 25],
      ['ripper', 36], ['bat', 42], ['spitter', 52]],
    items: [['heart', 21, 10], ['basket', 35], ['heart', 46], ['heart', 54]],
    points: [
      { id: 'rally-west', at: [37], art: 'traveler', crew: 3, only: 'rescue', clear: 'west-pack',
        label: ['Đón đội ở trạm Tây', 'Escort the team through West Checkpoint'],
        line: ['Linh: “Trạm Tây an toàn. Tôi đưa người bị thương qua rồi. Gặp ở trạm Đông!”', 'Linh: “West is clear. The injured are through. Meet us at East!”'] },
      { id: 'beacon', at: [44, 9], art: 'beacon', bonus: true, label: ['Bật đèn hiệu', 'Light the beacon'],
        line: ['Đèn hiệu đã phát vị trí đường băng cho tàu ngoài khơi.', 'The beacon broadcasts the runway position to ships offshore.'] },
      { id: 'solo-flight', at: [47], art: 'gate-open', only: 'leave', needs: ['flight-code'], ending: 'alone',
        label: ['Cất cánh một mình', 'Take off alone'] },
      { id: 'rally-east', at: [56], art: 'traveler', crew: 3, only: 'rescue', clear: 'east-pack', needs: ['rally-west'],
        boss: ['regent', 61], bossName: ['Con Đầu Đàn', 'The Alpha'], sound: 'roar',
        label: ['Đưa đội vào đường băng', 'Escort the team onto the runway'],
        line: ['Linh: “Cả đội lên máy bay rồi! Con đầu đàn đang chặn buồng lái, vòng qua nó!”',
          'Linh: “Everyone’s aboard! The alpha is blocking the cockpit. Get around it!”'] },
      { id: 'crew-flight', at: [64], art: 'gate-open', only: 'rescue', needs: ['flight-code', 'rally-east'], ending: 'together',
        label: ['Cất cánh cùng cả đội', 'Take off with the team'] }
    ],
    events: [
      { id: 'bridge-fall', tile: 18, sound: 'rumble', gaps: [[19, 3]],
        line: ['Cầu sập! Leo lên lối bảo trì phía trên.', 'The bridge is collapsing! Take the upper maintenance walkway.'] },
      { id: 'lava-rise', tile: 25, sound: 'rumble', lava: [[19, 3]], rocks: [[27, 11]],
        line: ['Dung nham tràn lên dưới cầu. Lối thấp bị chặn, bám theo giàn phía trên.', 'Lava rises under the bridge. The low road is blocked. Stay on the gantry.'] },
      { id: 'final-chase', tile: 30, sound: 'roar', enemies: [['ripper', 26], ['ripper', 33]],
        line: ['Đàn săn lại áp sát từ phía sau!', 'The pack is closing in from behind!'] },
      { id: 'west-pack', tile: 35, only: 'rescue', enemies: [['ripper', 39], ['spitter', 40]],
        alternate: ['backup-radio', ['Linh qua bộ đàm phụ: “Có hai con quanh trạm Tây. Chặn chúng trước khi chúng tôi ra.”',
          'Linh on the spare radio: “Two predators at West. Stop them before we come out.”']],
        line: ['Linh: “Chúng tôi ở trạm Tây. Chặn hai con đang lao tới!”', 'Linh: “We’re at West. Stop the two coming at us!”'] },
      { id: 'east-pack', tile: 53, only: 'rescue', enemies: [['spitter', 59], ['ripper', 60]],
        line: ['Linh: “Xuống dưới giàn. Đàn săn mồi đang chặn đường tới máy bay!”', 'Linh: “Get down under the gantry. The pack is blocking the way to the plane!”'] }
    ],
    exits: []
  }
};

const EXPEDITION_ENDINGS = {
  together: {
    title: ['Thoát đảo cùng nhau', 'Everyone Made It'],
    line: ['Linh kéo người cuối cùng lên khoang. Máy bay rời đường băng khi dung nham chạm hàng rào.',
      'Linh pulls the last survivor aboard. The plane lifts off as lava reaches the fence.']
  },
  alone: {
    title: ['Chiếc ghế trống', 'The Empty Seat'],
    line: ['Bạn thoát khỏi đảo một mình. Trong tai nghe, giọng Linh mất dần rồi tắt hẳn.',
      'You escape alone. In your headset, Linh’s voice fades and goes silent.']
  },
  trapped: {
    title: ['Mắc kẹt trên đảo', 'Stranded'],
    line: ['Dung nham cắt ngang đường băng. Cơ hội cất cánh cuối cùng đã qua.',
      'Lava cuts across the runway. The last chance to take off has passed.']
  }
};
const EXPEDITION_BEACON = ['Tàu ngoài khơi đã nhận được tín hiệu của đội.', 'A ship offshore has received the team’s signal.'];

for (const area of Object.values(EXPEDITION)) area.palette = AREAS[area.theme].palette;
Object.assign(AREAS, EXPEDITION);
