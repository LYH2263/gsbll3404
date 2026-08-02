SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS duty_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE duty_system;

-- 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    employee_id VARCHAR(50) NOT NULL UNIQUE COMMENT '工号',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    department VARCHAR(100) COMMENT '所在单位',
    phone VARCHAR(20) COMMENT '联系电话',
    position VARCHAR(50) COMMENT '职务',
    counselor_type VARCHAR(50) COMMENT '辅导员类型',
    job_status VARCHAR(20) DEFAULT '在岗' COMMENT '岗位状态',
    system_role VARCHAR(20) DEFAULT 'COUNSELOR' COMMENT '系统角色: COUNSELOR/COLLEGE/ADMIN',
    current_role VARCHAR(20) DEFAULT 'COUNSELOR' COMMENT '当前切换的角色',
    jurisdiction VARCHAR(200) COMMENT '管辖范围',
    account_status VARCHAR(20) DEFAULT '启用' COMMENT '账号状态',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 值班安排表
CREATE TABLE IF NOT EXISTS duty_schedule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '值班人员ID',
    duty_date DATE NOT NULL COMMENT '值班日期',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    end_time DATETIME NOT NULL COMMENT '结束时间',
    campus VARCHAR(50) NOT NULL COMMENT '校区',
    location VARCHAR(200) COMMENT '值班地点',
    dormitory_address VARCHAR(200) COMMENT '值班住宿地址',
    duty_type VARCHAR(50) DEFAULT '值班' COMMENT '值班性质',
    status VARCHAR(20) DEFAULT '未开始' COMMENT '状态: 未开始/值班中/已结束',
    is_workday TINYINT(1) DEFAULT 1 COMMENT '是否工作日',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 换班申请表
CREATE TABLE IF NOT EXISTS shift_change (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    applicant_id BIGINT NOT NULL COMMENT '申请人ID',
    target_id BIGINT NOT NULL COMMENT '目标换班人ID',
    original_schedule_id BIGINT NOT NULL COMMENT '原值班安排ID',
    target_schedule_id BIGINT COMMENT '目标值班安排ID',
    reason VARCHAR(500) COMMENT '换班说明',
    status VARCHAR(20) DEFAULT '审核中' COMMENT '状态: 审核中/已通过/已拒绝/已执行',
    admin_id BIGINT COMMENT '审核管理员ID',
    executed_at DATETIME COMMENT '执行时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES sys_user(id),
    FOREIGN KEY (target_id) REFERENCES sys_user(id),
    FOREIGN KEY (original_schedule_id) REFERENCES duty_schedule(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入初始管理员用户 (密码将在应用启动时由DataInitializer重新加密)
INSERT INTO sys_user (name, employee_id, password, department, phone, position, counselor_type, job_status, system_role, current_role, jurisdiction, account_status) VALUES
('管理员', 'admin', 'PLACEHOLDER', '学校管理部', '13800000001', '管理员', '管理岗', '在岗', 'ADMIN', 'ADMIN', '全校', '启用'),
('张三', '20240001', 'PLACEHOLDER', '计算机学院', '13800000002', '辅导员', '专职辅导员', '在岗', 'COUNSELOR', 'COUNSELOR', '计算机学院2024级', '启用'),
('李四', '20240002', 'PLACEHOLDER', '数学学院', '13800000003', '辅导员', '专职辅导员', '在岗', 'COUNSELOR', 'COUNSELOR', '数学学院2024级', '启用'),
('王五', '20240003', 'PLACEHOLDER', '外国语学院', '13800000004', '辅导员', '兼职辅导员', '在岗', 'COUNSELOR', 'COUNSELOR', '外国语学院2024级', '启用'),
('赵六', '20240004', 'PLACEHOLDER', '物理学院', '13800000005', '辅导员', '专职辅导员', '在岗', 'COLLEGE', 'COLLEGE', '物理学院', '启用'),
('孙七', '20240005', 'PLACEHOLDER', '化学学院', '13800000006', '学工部人员', '学工部', '在岗', 'COUNSELOR', 'COUNSELOR', '化学学院2024级', '启用'),
('周八', '20240006', 'PLACEHOLDER', '经济学院', '13800000007', '辅导员', '专职辅导员', '在岗', 'COUNSELOR', 'COUNSELOR', '经济学院2024级', '启用'),
('吴九', '20240007', 'PLACEHOLDER', '法学院', '13800000008', '辅导员', '兼职辅导员', '在岗', 'COUNSELOR', 'COUNSELOR', '法学院2024级', '启用');

-- 插入值班安排数据
INSERT INTO duty_schedule (user_id, duty_date, start_time, end_time, campus, location, dormitory_address, duty_type, status, is_workday) VALUES
(2, CURDATE(), CONCAT(CURDATE(), ' 08:00:00'), CONCAT(CURDATE(), ' 17:00:00'), 'A校区', '行政楼101', '学生公寓1号楼值班室', '值班', '值班中', 1),
(3, CURDATE(), CONCAT(CURDATE(), ' 09:00:00'), CONCAT(CURDATE(), ' 18:00:00'), 'B校区', '教学楼203', '学生公寓3号楼值班室', '值班', '值班中', 1),
(4, CURDATE(), CONCAT(CURDATE(), ' 17:00:00'), CONCAT(CURDATE(), ' 23:00:00'), 'A校区', '行政楼102', '学生公寓2号楼值班室', '值班', '未开始', 1),
(5, CURDATE(), CONCAT(CURDATE(), ' 18:00:00'), CONCAT(CURDATE(), ' 23:00:00'), 'B校区', '教学楼205', '学生公寓4号楼值班室', '值班', '未开始', 1),
(6, DATE_ADD(CURDATE(), INTERVAL 1 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 08:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 17:00:00'), 'A校区', '行政楼101', '学生公寓1号楼值班室', '值班', '未开始', 1),
(7, DATE_ADD(CURDATE(), INTERVAL 1 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 09:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 18:00:00'), 'B校区', '教学楼203', '学生公寓3号楼值班室', '值班', '未开始', 1),
(2, DATE_ADD(CURDATE(), INTERVAL 2 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 08:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 17:00:00'), 'A校区', '行政楼101', '学生公寓1号楼值班室', '值班', '未开始', 1),
(8, DATE_ADD(CURDATE(), INTERVAL 2 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 17:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 23:00:00'), 'B校区', '教学楼205', '学生公寓4号楼值班室', '值班', '未开始', 1),
(3, DATE_ADD(CURDATE(), INTERVAL -1 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL -1 DAY), ' 08:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL -1 DAY), ' 17:00:00'), 'A校区', '行政楼101', '学生公寓1号楼值班室', '值班', '已结束', 1),
(4, DATE_ADD(CURDATE(), INTERVAL -1 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL -1 DAY), ' 17:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL -1 DAY), ' 23:00:00'), 'B校区', '教学楼203', '学生公寓3号楼值班室', '值班', '已结束', 1),
(2, DATE_ADD(CURDATE(), INTERVAL -2 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL -2 DAY), ' 08:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL -2 DAY), ' 17:00:00'), 'A校区', '行政楼102', '学生公寓2号楼值班室', '值班', '已结束', 1),
(5, DATE_ADD(CURDATE(), INTERVAL -3 DAY), CONCAT(DATE_ADD(CURDATE(), INTERVAL -3 DAY), ' 09:00:00'), CONCAT(DATE_ADD(CURDATE(), INTERVAL -3 DAY), ' 18:00:00'), 'B校区', '教学楼205', '学生公寓4号楼值班室', '值班', '已结束', 0);

-- 插入换班申请数据
INSERT INTO shift_change (applicant_id, target_id, original_schedule_id, target_schedule_id, reason, status, executed_at, created_at) VALUES
(2, 3, 7, 6, '因家中有事需换班', '已执行', DATE_ADD(CURDATE(), INTERVAL -5 DAY), DATE_ADD(CURDATE(), INTERVAL -7 DAY)),
(4, 2, 3, 1, '身体不适申请换班', '审核中', NULL, CURDATE());
