// 25 个标准动作（在内存中，不需要存飞书）
export const EXERCISES = [
  { id:1, name:'杠铃卧推', body_part:'chest', equipment:'杠铃', difficulty:'中级', target_muscles:'胸大肌、三角肌前束、肱三头肌', description:'复合动作，是发展胸部力量与维度的经典训练。', standard_form:'1. 仰卧凳上，双脚踩稳地面\n2. 双手略宽于肩握杠\n3. 下放至胸下沿轻触\n4. 推起时不锁死肘关节\n5. 全程肩胛骨后缩下沉', common_mistakes:'弹胸借力 / 屁股离凳 / 手腕折叠', default_sets:4, default_reps:8 },
  { id:2, name:'哑铃卧推', body_part:'chest', equipment:'哑铃', difficulty:'初级', target_muscles:'胸大肌、三角肌前束', description:'哑铃活动范围更大，能更好刺激胸肌。', standard_form:'1. 仰卧，哑铃位于胸两侧\n2. 缓慢下放至感受胸部充分拉伸\n3. 推起时哑铃略向中间靠拢\n4. 顶峰时不让两哑铃相碰', common_mistakes:'幅度过小 / 借力摆动', default_sets:3, default_reps:10 },
  { id:3, name:'上斜哑铃卧推', body_part:'chest', equipment:'哑铃', difficulty:'中级', target_muscles:'上胸（胸大肌锁骨部）', description:'针对上胸薄弱者必练动作。', standard_form:'1. 凳子调至30-45度\n2. 哑铃贴近肩部下放\n3. 推起轨迹略向头顶斜上', common_mistakes:'凳子角度过大变成肩推', default_sets:3, default_reps:10 },
  { id:4, name:'俯卧撑', body_part:'chest', equipment:'徒手', difficulty:'初级', target_muscles:'胸大肌、三头、核心', description:'徒手胸部基础动作，随时随地可做。', standard_form:'1. 双手略宽于肩\n2. 身体保持一条直线\n3. 下放至胸距地面约一拳\n4. 全程收紧腹部', common_mistakes:'塌腰 / 撅屁股 / 幅度不到位', default_sets:3, default_reps:15 },
  { id:5, name:'引体向上', body_part:'back', equipment:'徒手', difficulty:'高级', target_muscles:'背阔肌、大圆肌、肱二头肌', description:'背部训练之王，自重训练核心动作。', standard_form:'1. 正握略宽于肩\n2. 启动时肩胛先下沉后收紧\n3. 拉至下巴过杠\n4. 缓慢下放控制离心', common_mistakes:'借力摆动 / 耸肩 / 幅度不足', default_sets:4, default_reps:6 },
  { id:6, name:'硬拉', body_part:'back', equipment:'杠铃', difficulty:'高级', target_muscles:'竖脊肌、臀大肌、腘绳肌、斜方肌', description:'全身性复合动作，提高整体力量基础。', standard_form:'1. 双脚与髋同宽，杠铃贴近小腿\n2. 屈髋为主，背部保持中立\n3. 发力时蹬地伸髋\n4. 杠铃贴身上行至完全站直', common_mistakes:'弓背 / 杠铃远离身体', default_sets:4, default_reps:5 },
  { id:7, name:'高位下拉', body_part:'back', equipment:'器械', difficulty:'初级', target_muscles:'背阔肌', description:'替代引体向上的友好动作，适合新手发展背宽。', standard_form:'1. 双手略宽于肩握杠\n2. 肩胛下沉启动\n3. 拉至上胸位置\n4. 缓慢回到顶端但不让重量回落', common_mistakes:'靠后仰借力', default_sets:3, default_reps:12 },
  { id:8, name:'坐姿划船', body_part:'back', equipment:'器械', difficulty:'初级', target_muscles:'背阔肌、菱形肌、中斜方肌', description:'增加背部厚度的核心动作。', standard_form:'1. 挺胸坐直\n2. 两侧肩胛骨向后挤压\n3. 拉至腹部位置\n4. 控制离心慢慢回', common_mistakes:'弓背 / 用腰部摇摆', default_sets:3, default_reps:12 },
  { id:9, name:'杠铃深蹲', body_part:'legs', equipment:'杠铃', difficulty:'高级', target_muscles:'股四头肌、臀大肌、腘绳肌', description:'腿部训练之王。', standard_form:'1. 双脚与肩同宽，脚尖略外展\n2. 杠铃置于斜方肌上沿\n3. 屈髋屈膝同时下蹲至大腿与地面平行\n4. 膝盖方向与脚尖一致\n5. 发力蹬地起身', common_mistakes:'膝内扣 / 弓背 / 蹲不到位', default_sets:4, default_reps:8 },
  { id:10, name:'腿举', body_part:'legs', equipment:'器械', difficulty:'初级', target_muscles:'股四头肌、臀大肌', description:'安全友好的腿部增肌动作。', standard_form:'1. 双脚与肩同宽，置于踏板中部\n2. 缓慢屈膝下放至90度左右\n3. 推起时不锁死膝盖\n4. 腰部始终贴靠靠背', common_mistakes:'膝盖锁死 / 腰部离开靠背', default_sets:3, default_reps:12 },
  { id:11, name:'罗马尼亚硬拉', body_part:'legs', equipment:'杠铃', difficulty:'中级', target_muscles:'腘绳肌、臀大肌', description:'强化腿后链与臀部。', standard_form:'1. 站姿与肩同宽\n2. 微屈膝固定\n3. 屈髋让杠铃贴小腿下行\n4. 感到腘绳肌充分拉伸后伸髋起身', common_mistakes:'弓背 / 膝盖动作过多', default_sets:3, default_reps:10 },
  { id:12, name:'保加利亚分腿蹲', body_part:'legs', equipment:'哑铃', difficulty:'中级', target_muscles:'股四头肌、臀大肌', description:'单腿训练之王，改善左右肌力差异。', standard_form:'1. 后脚架于凳上\n2. 前腿下蹲至大腿平行地面\n3. 前膝盖不超过脚尖太多\n4. 发力时通过前脚跟蹬起', common_mistakes:'重心过于偏前', default_sets:3, default_reps:10 },
  { id:13, name:'哑铃肩上推举', body_part:'shoulders', equipment:'哑铃', difficulty:'中级', target_muscles:'三角肌前束、中束', description:'发展三角肌整体维度的核心动作。', standard_form:'1. 坐姿，背部贴靠\n2. 哑铃举至肩两侧，掌心朝前\n3. 推起时不锁死肘关节\n4. 缓慢下放至耳部高度', common_mistakes:'腰部过度反弓借力', default_sets:3, default_reps:10 },
  { id:14, name:'哑铃侧平举', body_part:'shoulders', equipment:'哑铃', difficulty:'初级', target_muscles:'三角肌中束', description:'塑造肩宽必练动作。', standard_form:'1. 站姿微屈膝\n2. 肘略屈\n3. 缓慢侧抬至与肩平\n4. 控制下落，不靠惯性', common_mistakes:'甩动借力 / 抬过肩高耸肩', default_sets:4, default_reps:12 },
  { id:15, name:'面拉', body_part:'shoulders', equipment:'器械', difficulty:'初级', target_muscles:'三角肌后束、中下斜方肌', description:'强化肩后链与改善体态。', standard_form:'1. 调整滑轮至面部高度\n2. 双手反握绳索\n3. 拉向面部，肘高于肩\n4. 在顶端外旋肩关节', common_mistakes:'重量过大 / 肘下沉', default_sets:3, default_reps:15 },
  { id:16, name:'杠铃弯举', body_part:'arms', equipment:'杠铃', difficulty:'初级', target_muscles:'肱二头肌', description:'发展二头维度的经典动作。', standard_form:'1. 站姿与肩同宽\n2. 大臂贴身，仅小臂运动\n3. 弯举至顶端略停\n4. 缓慢下放', common_mistakes:'肘部前后晃动 / 借腰发力', default_sets:3, default_reps:10 },
  { id:17, name:'哑铃锤式弯举', body_part:'arms', equipment:'哑铃', difficulty:'初级', target_muscles:'肱肌、肱桡肌、肱二头肌', description:'增加手臂粗度。', standard_form:'1. 哑铃掌心相对\n2. 弯举至顶端\n3. 缓慢下放控制离心', common_mistakes:'动作过快', default_sets:3, default_reps:12 },
  { id:18, name:'绳索下压', body_part:'arms', equipment:'器械', difficulty:'初级', target_muscles:'肱三头肌', description:'练三头的孤立动作。', standard_form:'1. 大臂贴身固定\n2. 仅小臂下压至完全伸直\n3. 顶峰收缩1秒\n4. 缓慢回到起点', common_mistakes:'上体前倾借力', default_sets:3, default_reps:12 },
  { id:19, name:'窄距俯卧撑', body_part:'arms', equipment:'徒手', difficulty:'中级', target_muscles:'肱三头肌、胸内侧', description:'徒手三头训练。', standard_form:'1. 双手与肩同宽或更窄\n2. 肘部贴身下放\n3. 推起至手臂伸直', common_mistakes:'肘外展过多', default_sets:3, default_reps:12 },
  { id:20, name:'平板支撑', body_part:'core', equipment:'徒手', difficulty:'初级', target_muscles:'腹横肌、腹直肌、核心', description:'发展核心稳定性的基础动作。', standard_form:'1. 肘部位于肩正下方\n2. 身体一条直线\n3. 收紧臀部和腹部\n4. 自然呼吸', common_mistakes:'塌腰 / 撅臀 / 颈部紧张', default_sets:3, default_reps:60 },
  { id:21, name:'卷腹', body_part:'core', equipment:'徒手', difficulty:'初级', target_muscles:'腹直肌', description:'腹部基础动作。', standard_form:'1. 仰卧屈膝\n2. 双手轻贴耳后\n3. 利用腹肌收缩抬起上背\n4. 缓慢下放', common_mistakes:'用手拽脖子', default_sets:3, default_reps:20 },
  { id:22, name:'悬垂举腿', body_part:'core', equipment:'徒手', difficulty:'中级', target_muscles:'腹直肌下部', description:'强化下腹的进阶动作。', standard_form:'1. 双手悬挂单杠\n2. 卷腹同时抬腿\n3. 抬至大腿与地面平行或更高\n4. 缓慢下放', common_mistakes:'靠摆动惯性', default_sets:3, default_reps:12 },
  { id:23, name:'慢跑', body_part:'cardio', equipment:'徒手', difficulty:'初级', target_muscles:'心肺、腿部', description:'基础有氧，燃脂效果稳定。', standard_form:'1. 配速保持能正常说话\n2. 落地以前脚掌或全脚掌\n3. 步频比步幅更重要', common_mistakes:'后脚跟硬着地', default_sets:1, default_reps:30 },
  { id:24, name:'HIIT循环', body_part:'cardio', equipment:'徒手', difficulty:'中级', target_muscles:'全身、心肺', description:'高强度间歇，时间短燃脂效率高。', standard_form:'1. 30秒高强度（如开合跳/波比跳）\n2. 30秒低强度恢复\n3. 重复8-12轮', common_mistakes:'动作变形', default_sets:1, default_reps:20 },
  { id:25, name:'划船机', body_part:'cardio', equipment:'器械', difficulty:'初级', target_muscles:'全身、心肺', description:'低冲击全身有氧。', standard_form:'1. 蹬腿→后摆躯干→拉手\n2. 回程相反顺序\n3. 节奏均匀', common_mistakes:'靠手臂主导发力', default_sets:1, default_reps:20 }
];

export const PLAN_TEMPLATES = {
  3: [
    { title:'推日（胸+肩+三头）', body_parts:['chest','shoulders','arms'] },
    { title:'拉日（背+二头）',     body_parts:['back','arms'] },
    { title:'腿日（腿+核心）',     body_parts:['legs','core'] }
  ],
  4: [
    { title:'胸+三头',  body_parts:['chest','arms'] },
    { title:'背+二头',  body_parts:['back','arms'] },
    { title:'腿+核心',  body_parts:['legs','core'] },
    { title:'肩+核心',  body_parts:['shoulders','core'] }
  ],
  5: [
    { title:'胸日',       body_parts:['chest'] },
    { title:'背日',       body_parts:['back'] },
    { title:'腿日',       body_parts:['legs'] },
    { title:'肩日',       body_parts:['shoulders'] },
    { title:'手臂+核心',  body_parts:['arms','core'] }
  ],
  6: [
    { title:'胸+三头',    body_parts:['chest','arms'] },
    { title:'背+二头',    body_parts:['back','arms'] },
    { title:'腿日',       body_parts:['legs'] },
    { title:'肩+核心',    body_parts:['shoulders','core'] },
    { title:'有氧+核心',  body_parts:['cardio','core'] },
    { title:'弱项补充',   body_parts:['chest','back'] }
  ]
};

export function pickExercises(parts, n=6) {
  const pool = EXERCISES.filter(e => parts.includes(e.body_part));
  return pool.slice().sort(() => Math.random() - 0.5).slice(0, n);
}
