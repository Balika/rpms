

USE `ppms` ;

-- -----------------------------------------------------
-- Table `ppms`.`agency`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`agency` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(255) NOT NULL,
  `mandate` LONGTEXT NULL DEFAULT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`user`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`user` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `firstname` VARCHAR(255) NOT NULL,
  `lastname` VARCHAR(255) NOT NULL,
  `contact_no` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  `is_active` TINYINT(1) NOT NULL,
  `expired` TINYINT(1) NOT NULL,
  `facebook_id` VARCHAR(255) NULL DEFAULT NULL,
  `linkedin_id` VARCHAR(255) NULL DEFAULT NULL,
  `username` VARCHAR(255) NOT NULL,
  `username_canonical` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `email_canonical` VARCHAR(255) NOT NULL,
  `enabled` TINYINT(1) NOT NULL,
  `credentials_expired` TINYINT(1) NOT NULL,
  `locked` TINYINT(1) NOT NULL,
  `expires_at` DATETIME NULL DEFAULT NULL,
  `salt` VARCHAR(255) NULL DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `last_login` DATETIME NULL DEFAULT NULL,
  `confirmation_token` VARCHAR(255) NULL DEFAULT NULL,
  `password_reset_token` VARCHAR(255) NULL DEFAULT NULL,
  `password_requested_at` DATETIME NULL DEFAULT NULL,
  `roles` LONGTEXT NOT NULL COMMENT '(DC2Type:array)',
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`region`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`region` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`town`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`town` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `region_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_4CE6C7A498260155` (`region_id` ASC) VISIBLE,
  CONSTRAINT `FK_4CE6C7A498260155`
    FOREIGN KEY (`region_id`)
    REFERENCES `ppms`.`region` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`projector`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`projector` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `head_office_id` INT NULL DEFAULT NULL,
  `head_office_town_id` INT NULL DEFAULT NULL,
  `user_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `primary_mobile` VARCHAR(255) NOT NULL,
  `secondary_mobile` VARCHAR(255) NULL DEFAULT NULL,
  `primary_telephone` VARCHAR(255) NULL DEFAULT NULL,
  `secondary_telephone` VARCHAR(255) NULL DEFAULT NULL,
  `email` VARCHAR(255) NULL DEFAULT NULL,
  `website` VARCHAR(255) NULL DEFAULT NULL,
  `year_established` INT NULL DEFAULT NULL,
  `registration_date` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_437BD2EF7FAF4F07` (`head_office_id` ASC) VISIBLE,
  INDEX `IDX_437BD2EFA833B102` (`head_office_town_id` ASC) VISIBLE,
  INDEX `IDX_437BD2EFA76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_437BD2EF7FAF4F07`
    FOREIGN KEY (`head_office_id`)
    REFERENCES `ppms`.`region` (`id`),
  CONSTRAINT `FK_437BD2EFA76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`),
  CONSTRAINT `FK_437BD2EFA833B102`
    FOREIGN KEY (`head_office_town_id`)
    REFERENCES `ppms`.`town` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`project_type`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`project_type` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(255) NULL DEFAULT NULL,
  `description` LONGTEXT NULL DEFAULT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`project`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`project` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `projector_id` INT NOT NULL,
  `region_id` INT NOT NULL,
  `agency_id` INT NOT NULL,
  `project_type_id` INT NOT NULL,
  `start_node_id` INT NOT NULL,
  `end_node_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `title` LONGTEXT NOT NULL,
  `details` LONGTEXT NULL DEFAULT NULL,
  `length` DECIMAL(10,2) NOT NULL,
  `project_sum_cedi` DECIMAL(20,3) NOT NULL,
  `project_sum_dollar` DECIMAL(20,3) NULL DEFAULT NULL,
  `award_date` DATETIME NULL DEFAULT NULL,
  `commencement_date` DATETIME NULL DEFAULT NULL,
  `start_coordinates` LONGTEXT NULL DEFAULT NULL COMMENT '(DC2Type:array)',
  `end_coordinates` LONGTEXT NULL DEFAULT NULL COMMENT '(DC2Type:array)',
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_E98F2859B0265DC7` (`projector_id` ASC) VISIBLE,
  INDEX `IDX_E98F285998260155` (`region_id` ASC) VISIBLE,
  INDEX `IDX_E98F2859CDEADB2A` (`agency_id` ASC) VISIBLE,
  INDEX `IDX_E98F2859CD1DF15B` (`project_type_id` ASC) VISIBLE,
  INDEX `IDX_E98F2859B6C8C304` (`start_node_id` ASC) VISIBLE,
  INDEX `IDX_E98F2859D3C2CE3E` (`end_node_id` ASC) VISIBLE,
  INDEX `IDX_E98F2859A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_E98F285998260155`
    FOREIGN KEY (`region_id`)
    REFERENCES `ppms`.`region` (`id`),
  CONSTRAINT `FK_E98F2859A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`),
  CONSTRAINT `FK_E98F2859B0265DC7`
    FOREIGN KEY (`projector_id`)
    REFERENCES `ppms`.`projector` (`id`),
  CONSTRAINT `FK_E98F2859B6C8C304`
    FOREIGN KEY (`start_node_id`)
    REFERENCES `ppms`.`town` (`id`),
  CONSTRAINT `FK_E98F2859CD1DF15B`
    FOREIGN KEY (`project_type_id`)
    REFERENCES `ppms`.`project_type` (`id`),
  CONSTRAINT `FK_E98F2859CDEADB2A`
    FOREIGN KEY (`agency_id`)
    REFERENCES `ppms`.`agency` (`id`),
  CONSTRAINT `FK_E98F2859D3C2CE3E`
    FOREIGN KEY (`end_node_id`)
    REFERENCES `ppms`.`town` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`ipc`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`ipc` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `ipc_amount` DECIMAL(20,3) NOT NULL,
  `amount_approved` DECIMAL(20,3) NULL DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL,
  `date_approved` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_A769DE272576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_A769DE27A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_A769DE272576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_A769DE27A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`classification`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`classification` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `name` LONGTEXT NULL DEFAULT NULL,
  `description` LONGTEXT NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_456BD231A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_456BD231A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`funding_source`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`funding_source` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(255) NULL DEFAULT NULL,
  `description` VARCHAR(255) NULL DEFAULT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`project_funding_source`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`project_funding_source` (
  `project_id` INT NOT NULL,
  `funding_source_id` INT NOT NULL,
  PRIMARY KEY (`project_id`, `funding_source_id`),
  INDEX `IDX_F330B2A42576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_F330B2A488FD1B01` (`funding_source_id` ASC) VISIBLE,
  CONSTRAINT `FK_F330B2A42576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`)
    ON DELETE CASCADE,
  CONSTRAINT `FK_F330B2A488FD1B01`
    FOREIGN KEY (`funding_source_id`)
    REFERENCES `ppms`.`funding_source` (`id`)
    ON DELETE CASCADE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`project_revisions`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`project_revisions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `revised_sum_cedi` DECIMAL(20,3) NOT NULL,
  `revised_sum_dollar` DECIMAL(20,3) NULL DEFAULT NULL,
  `revised_completion_date` DATETIME NULL DEFAULT NULL,
  `is_vo` TINYINT(1) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_A4267A132576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_A4267A13A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_A4267A132576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_A4267A13A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`contractor_classification`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`contractor_classification` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `contractor_id` INT NOT NULL,
  `classification_date` DATETIME NOT NULL,
  `expiry_date` DATETIME NOT NULL,
  `is_current` TINYINT(1) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_9EF5BF8EB0265DC7` (`contractor_id` ASC) VISIBLE,
  CONSTRAINT `FK_9EF5BF8EB0265DC7`
    FOREIGN KEY (`contractor_id`)
    REFERENCES `ppms`.`contractor` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`designation`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`designation` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(55) NOT NULL,
  `short_name` VARCHAR(25) NULL DEFAULT NULL,
  `description` TEXT NULL DEFAULT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`doctrine_migration_versions`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`doctrine_migration_versions` (
  `version` VARCHAR(191) COLLATE 'utf8mb3_unicode_ci' NOT NULL,
  `executed_at` DATETIME NULL DEFAULT NULL,
  `execution_time` INT NULL DEFAULT NULL,
  PRIMARY KEY (`version`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `ppms`.`ipc`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`ipc` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NULL DEFAULT NULL,
  `ipc_number` VARCHAR(255) NOT NULL,
  `ipc_amount` DECIMAL(20,3) NOT NULL,
  `amount_approved` DECIMAL(20,3) NULL DEFAULT NULL,
  `ipc_date` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_43C360A92576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_43C360A9A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_43C360A92576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_43C360A9A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`ipcstatus`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`ipcstatus` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `ipc_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `status_start` DATETIME NOT NULL,
  `status_end` DATETIME NULL DEFAULT NULL,
  `remarks` LONGTEXT NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_CA052006D7785B31` (`ipc_id` ASC) VISIBLE,
  INDEX `IDX_CA052006A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_CA052006A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`),
  CONSTRAINT `FK_CA052006D7785B31`
    FOREIGN KEY (`ipc_id`)
    REFERENCES `ppms`.`ipc` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`media`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`media` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `entity_name` VARCHAR(255) NOT NULL,
  `entity_id` INT NOT NULL,
  `caption` LONGTEXT NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_6A2CA10CA76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_6A2CA10CA76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`messenger_messages`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`messenger_messages` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `body` LONGTEXT NOT NULL,
  `headers` LONGTEXT NOT NULL,
  `queue_name` VARCHAR(190) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `available_at` DATETIME NOT NULL,
  `delivered_at` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_75EA56E0FB7336F0` (`queue_name` ASC) VISIBLE,
  INDEX `IDX_75EA56E0E3BD61CE` (`available_at` ASC) VISIBLE,
  INDEX `IDX_75EA56E016BA31DB` (`delivered_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`payment`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`payment` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `ipc_id` INT NULL DEFAULT NULL,
  `user_id` INT NOT NULL,
  `amount_paid` DECIMAL(20,3) NOT NULL,
  `payment_category` VARCHAR(255) NOT NULL,
  `date_paid` DATETIME NOT NULL,
  `remarks` LONGTEXT NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_6D28840D2576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_6D28840D7096A49F` (`ipc_id` ASC) VISIBLE,
  INDEX `IDX_6D28840DA76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_6D28840D2576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_6D28840D7096A49F`
    FOREIGN KEY (`ipc_id`)
    REFERENCES `ppms`.`ipc` (`id`),
  CONSTRAINT `FK_6D28840DA76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`procurment_method`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`procurment_method` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(255) NULL DEFAULT NULL,
  `description` LONGTEXT NULL DEFAULT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`progress`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`progress` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `title` VARCHAR(255) NULL DEFAULT NULL,
  `details` LONGTEXT NULL DEFAULT NULL,
  `physical` DECIMAL(10,2) NOT NULL,
  `financial` DECIMAL(10,2) NOT NULL,
  `physical_remarks` LONGTEXT NULL DEFAULT NULL,
  `financial_remarks` LONGTEXT NULL DEFAULT NULL,
  `is_latest` TINYINT(1) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_2201F2462576E0FD` (`project_id` ASC) VISIBLE,
  CONSTRAINT `FK_2201F2462576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`related_project`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`related_project` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `main_project_id` INT NOT NULL,
  `related_project_id` INT NOT NULL,
  `user_id` INT NULL DEFAULT NULL,
  `relation_type` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_4F0C66F4F1F5286B` (`main_project_id` ASC) VISIBLE,
  INDEX `IDX_4F0C66F4EE9D9E79` (`related_project_id` ASC) VISIBLE,
  INDEX `IDX_4F0C66F4A76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_4F0C66F4A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`),
  CONSTRAINT `FK_4F0C66F4EE9D9E79`
    FOREIGN KEY (`related_project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_4F0C66F4F1F5286B`
    FOREIGN KEY (`main_project_id`)
    REFERENCES `ppms`.`project` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`staff`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`staff` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NULL DEFAULT NULL,
  `designation_id` INT NULL DEFAULT NULL,
  `region_id` INT NULL DEFAULT NULL,
  `designation_alias` VARCHAR(55) NULL DEFAULT NULL,
  `position` VARCHAR(255) NULL DEFAULT NULL,
  `title` VARCHAR(255) NULL DEFAULT NULL,
  `firstname` VARCHAR(255) NOT NULL,
  `lastname` VARCHAR(255) NOT NULL,
  `other_name` VARCHAR(255) NULL DEFAULT NULL,
  `gender` VARCHAR(255) NULL DEFAULT NULL,
  `address` LONGTEXT NULL DEFAULT NULL,
  `email` VARCHAR(255) NULL DEFAULT NULL,
  `date_of_birth` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `UNIQ_426EF392A76ED395` (`user_id` ASC) VISIBLE,
  INDEX `IDX_426EF392FAC7D83F` (`designation_id` ASC) VISIBLE,
  INDEX `IDX_426EF39298260155` (`region_id` ASC) VISIBLE,
  CONSTRAINT `FK_426EF39298260155`
    FOREIGN KEY (`region_id`)
    REFERENCES `ppms`.`region` (`id`),
  CONSTRAINT `FK_426EF392A76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`),
  CONSTRAINT `FK_426EF392FAC7D83F`
    FOREIGN KEY (`designation_id`)
    REFERENCES `ppms`.`designation` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`vos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`vos` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `project_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NULL DEFAULT NULL,
  `details` LONGTEXT NULL DEFAULT NULL,
  `revised_completion_date` DATETIME NULL DEFAULT NULL,
  `variation_amount` DECIMAL(20,3) NULL DEFAULT NULL,
  `reasons_for_variation` LONGTEXT NULL DEFAULT NULL,
  `date_approved` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_84549A1E2576E0FD` (`project_id` ASC) VISIBLE,
  INDEX `IDX_84549A1EA76ED395` (`user_id` ASC) VISIBLE,
  CONSTRAINT `FK_84549A1E2576E0FD`
    FOREIGN KEY (`project_id`)
    REFERENCES `ppms`.`project` (`id`),
  CONSTRAINT `FK_84549A1EA76ED395`
    FOREIGN KEY (`user_id`)
    REFERENCES `ppms`.`user` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `ppms`.`vodetails`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ppms`.`vodetails` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `vo_id` INT NOT NULL,
  `item_name` VARCHAR(255) NOT NULL,
  `item_value` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `IDX_8331C8124AF51905` (`vo_id` ASC) VISIBLE,
  CONSTRAINT `FK_8331C8124AF51905`
    FOREIGN KEY (`vo_id`)
    REFERENCES `ppms`.`vos` (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
