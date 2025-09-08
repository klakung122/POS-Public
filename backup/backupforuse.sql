-- MySQL dump 10.13  Distrib 8.0.19, for Win64 (x86_64)
--
-- Host: localhost    Database: pos
-- ------------------------------------------------------
-- Server version	8.4.5

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `areas`
--

DROP TABLE IF EXISTS `areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areas`
--

LOCK TABLES `areas` WRITE;
/*!40000 ALTER TABLE `areas` DISABLE KEYS */;
INSERT INTO `areas` VALUES (43,'ZONE1'),(44,'ZONE2'),(45,'ZONE3');
/*!40000 ALTER TABLE `areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_buffets`
--

DROP TABLE IF EXISTS `bill_buffets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_buffets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_id` int NOT NULL,
  `buffet_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `buffet_id` (`buffet_id`),
  CONSTRAINT `bill_buffets_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `bill_headers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bill_buffets_ibfk_2` FOREIGN KEY (`buffet_id`) REFERENCES `buffets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_buffets`
--

LOCK TABLES `bill_buffets` WRITE;
/*!40000 ALTER TABLE `bill_buffets` DISABLE KEYS */;
/*!40000 ALTER TABLE `bill_buffets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_headers`
--

DROP TABLE IF EXISTS `bill_headers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_headers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `user_id` int DEFAULT NULL,
  `username` varchar(100) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(50) NOT NULL,
  `area_name` varchar(100) NOT NULL,
  `subtotal_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `vat_percent` int DEFAULT '0',
  `vat_amount` decimal(10,2) DEFAULT '0.00',
  `vat_mode` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'exclude',
  `service_charge_percent` int DEFAULT '0',
  `service_charge_amount` decimal(10,2) DEFAULT '0.00',
  `rounding_mode` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'none',
  `rounding_amount` decimal(10,2) DEFAULT '0.00',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `final_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `close_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bill_headers_users_FK` (`user_id`),
  KEY `bill_headers_tables_FK` (`table_id`),
  CONSTRAINT `bill_headers_tables_FK` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `bill_headers_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=267 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_headers`
--

LOCK TABLES `bill_headers` WRITE;
/*!40000 ALTER TABLE `bill_headers` DISABLE KEYS */;
/*!40000 ALTER TABLE `bill_headers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_item_choices`
--

DROP TABLE IF EXISTS `bill_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_item_id` int NOT NULL,
  `choice_id` int DEFAULT NULL,
  `choice_label` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bill_item_id` (`bill_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `bill_item_choices_billitem_FK` FOREIGN KEY (`bill_item_id`) REFERENCES `bill_items` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `bill_item_choices_choice_FK` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=152 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_item_choices`
--

LOCK TABLES `bill_item_choices` WRITE;
/*!40000 ALTER TABLE `bill_item_choices` DISABLE KEYS */;
/*!40000 ALTER TABLE `bill_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_items`
--

DROP TABLE IF EXISTS `bill_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_id` int NOT NULL,
  `menu_id` int DEFAULT NULL,
  `menu_name` varchar(255) NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `bill_items_bill_FK` FOREIGN KEY (`bill_id`) REFERENCES `bill_headers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bill_items_menu_FK` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=211 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_items`
--

LOCK TABLES `bill_items` WRITE;
/*!40000 ALTER TABLE `bill_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `bill_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `buffet_menu_items`
--

DROP TABLE IF EXISTS `buffet_menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `buffet_menu_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `buffet_id` int NOT NULL,
  `menu_id` int NOT NULL,
  `is_buffet_included` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `buffet_menu_items_buffet_id_IDX` (`buffet_id`,`menu_id`) USING BTREE,
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `buffet_menu_items_ibfk_1` FOREIGN KEY (`buffet_id`) REFERENCES `buffets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `buffet_menu_items_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=179 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `buffet_menu_items`
--

LOCK TABLES `buffet_menu_items` WRITE;
/*!40000 ALTER TABLE `buffet_menu_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `buffet_menu_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `buffets`
--

DROP TABLE IF EXISTS `buffets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `buffets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `buffets`
--

LOCK TABLES `buffets` WRITE;
/*!40000 ALTER TABLE `buffets` DISABLE KEYS */;
/*!40000 ALTER TABLE `buffets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_item_choices`
--

DROP TABLE IF EXISTS `cart_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cart_item_id` int NOT NULL,
  `choice_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `cart_item_id` (`cart_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `cart_item_choices_ibfk_1` FOREIGN KEY (`cart_item_id`) REFERENCES `cart_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_item_choices_ibfk_2` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=297 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_item_choices`
--

LOCK TABLES `cart_item_choices` WRITE;
/*!40000 ALTER TABLE `cart_item_choices` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_id` int NOT NULL,
  `menu_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `table_id` (`table_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=604 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choice_group_translations`
--

DROP TABLE IF EXISTS `choice_group_translations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choice_group_translations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `group_id` int NOT NULL,
  `lang_code` varchar(10) NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_group_lang` (`group_id`,`lang_code`),
  CONSTRAINT `choice_group_translations_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `choice_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choice_group_translations`
--

LOCK TABLES `choice_group_translations` WRITE;
/*!40000 ALTER TABLE `choice_group_translations` DISABLE KEYS */;
INSERT INTO `choice_group_translations` VALUES (21,52,'en','egg'),(22,52,'zh','蛋'),(23,51,'en','meat'),(24,51,'zh','肉');
/*!40000 ALTER TABLE `choice_group_translations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choice_groups`
--

DROP TABLE IF EXISTS `choice_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choice_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `is_required` tinyint(1) DEFAULT '0',
  `is_multiple` tinyint(1) DEFAULT '0',
  `max_choices` int DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choice_groups`
--

LOCK TABLES `choice_groups` WRITE;
/*!40000 ALTER TABLE `choice_groups` DISABLE KEYS */;
INSERT INTO `choice_groups` VALUES (51,'เนื้อสัตว์',0,1,3),(52,'ไข่',0,0,1);
/*!40000 ALTER TABLE `choice_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choice_translations`
--

DROP TABLE IF EXISTS `choice_translations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choice_translations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `choice_id` int NOT NULL,
  `lang_code` varchar(10) NOT NULL,
  `label` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_choice_lang` (`choice_id`,`lang_code`),
  CONSTRAINT `choice_translations_ibfk_1` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choice_translations`
--

LOCK TABLES `choice_translations` WRITE;
/*!40000 ALTER TABLE `choice_translations` DISABLE KEYS */;
INSERT INTO `choice_translations` VALUES (53,139,'en','fried egg'),(54,139,'zh','煎蛋'),(55,140,'en','Scrambled eggs'),(56,140,'zh','炒鸡蛋'),(57,141,'en','pig'),(58,141,'zh','猪'),(59,142,'en','chicken'),(60,142,'zh','鸡'),(61,143,'en','Crispy pork'),(62,143,'zh','脆皮猪肉'),(63,144,'en','shrimp'),(64,144,'zh','虾'),(65,145,'en','fish'),(66,145,'zh','鱼'),(67,146,'en','squid'),(68,146,'zh','乌贼'),(69,147,'en','Seafood'),(70,147,'zh','海鲜');
/*!40000 ALTER TABLE `choice_translations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choices`
--

DROP TABLE IF EXISTS `choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `group_id` int DEFAULT NULL,
  `label` varchar(100) NOT NULL,
  `price_mode` enum('default','add') DEFAULT 'default',
  `extra_price` decimal(10,2) DEFAULT '0.00',
  `available` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `group_id` (`group_id`),
  CONSTRAINT `choices_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `choice_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=148 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choices`
--

LOCK TABLES `choices` WRITE;
/*!40000 ALTER TABLE `choices` DISABLE KEYS */;
INSERT INTO `choices` VALUES (139,52,'ไข่ดาว','add',10.00,1),(140,52,'ไข่ข้น','add',10.00,1),(141,51,'หมู','default',0.00,1),(142,51,'ไก่','default',0.00,1),(143,51,'หมูกรอบ','add',10.00,1),(144,51,'กุ้ง','add',10.00,1),(145,51,'ปลา','add',10.00,1),(146,51,'ปลาหมึก','add',10.00,1),(147,51,'ซีฟู้ด','add',10.00,1);
/*!40000 ALTER TABLE `choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `languages`
--

DROP TABLE IF EXISTS `languages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `languages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(10) NOT NULL,
  `name` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `languages`
--

LOCK TABLES `languages` WRITE;
/*!40000 ALTER TABLE `languages` DISABLE KEYS */;
INSERT INTO `languages` VALUES (1,'th','ไทย',1),(2,'en','English',1),(3,'zh','中文 (Chinese)',1),(4,'ja','日本語 (Japanese)',0),(5,'ko','한국어 (Korean)',0),(6,'fr','Français (French)',0),(7,'de','Deutsch (German)',0),(8,'ru','Русский (Russian)',0),(9,'es','Español (Spanish)',0),(10,'vi','Tiếng Việt (Vietnamese)',0);
/*!40000 ALTER TABLE `languages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_categories`
--

DROP TABLE IF EXISTS `menu_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_categories`
--

LOCK TABLES `menu_categories` WRITE;
/*!40000 ALTER TABLE `menu_categories` DISABLE KEYS */;
INSERT INTO `menu_categories` VALUES (49,'จานหลัก',0),(50,'ของทานเล่น',3),(51,'ของหวาน',4),(53,'เนื้อสัตว์',1),(54,'ผัก',2);
/*!40000 ALTER TABLE `menu_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_category_translations`
--

DROP TABLE IF EXISTS `menu_category_translations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_category_translations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `lang_code` varchar(10) NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_category_lang` (`category_id`,`lang_code`),
  CONSTRAINT `menu_category_translations_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_category_translations`
--

LOCK TABLES `menu_category_translations` WRITE;
/*!40000 ALTER TABLE `menu_category_translations` DISABLE KEYS */;
INSERT INTO `menu_category_translations` VALUES (20,49,'en','Main dish'),(21,49,'zh','主菜'),(22,50,'en','Snacks'),(23,50,'zh','小吃'),(24,51,'en','dessert'),(25,51,'zh','甜点'),(28,53,'en','meat'),(29,53,'zh','肉'),(30,54,'en','vegetable'),(31,54,'zh','蔬菜');
/*!40000 ALTER TABLE `menu_category_translations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_choice_groups`
--

DROP TABLE IF EXISTS `menu_choice_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_choice_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menu_id` int NOT NULL,
  `choice_group_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `menu_id` (`menu_id`),
  KEY `choice_group_id` (`choice_group_id`),
  CONSTRAINT `menu_choice_groups_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE,
  CONSTRAINT `menu_choice_groups_ibfk_2` FOREIGN KEY (`choice_group_id`) REFERENCES `choice_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=89 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_choice_groups`
--

LOCK TABLES `menu_choice_groups` WRITE;
/*!40000 ALTER TABLE `menu_choice_groups` DISABLE KEYS */;
INSERT INTO `menu_choice_groups` VALUES (83,85,51),(84,85,52),(87,86,51),(88,86,52);
/*!40000 ALTER TABLE `menu_choice_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_translations`
--

DROP TABLE IF EXISTS `menu_translations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_translations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menu_id` int NOT NULL,
  `lang_code` varchar(10) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_menu_lang` (`menu_id`,`lang_code`),
  CONSTRAINT `menu_translations_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_translations`
--

LOCK TABLES `menu_translations` WRITE;
/*!40000 ALTER TABLE `menu_translations` DISABLE KEYS */;
INSERT INTO `menu_translations` VALUES (30,85,'en','sweet basil',''),(31,85,'zh','甜罗勒',''),(34,86,'en','Roasted with chili and salt',''),(35,86,'zh','用辣椒和盐烤制',''),(46,88,'en','Blade meat',''),(47,88,'zh','刀片肉',''),(48,87,'en','Sliced pork belly',''),(49,87,'zh','五花肉片',''),(54,89,'en','Enoki mushrooms',''),(55,89,'zh','金针菇',''),(56,90,'en','Chinese kale',''),(57,90,'zh','芥兰',''),(58,91,'en','Sliced pork loin',''),(59,91,'zh','猪里脊肉片',''),(60,92,'en','Pork liver',''),(61,92,'zh','猪肝',''),(64,93,'en','Marinated pork','Pork marinated in sesame oil'),(65,93,'zh','腌猪肉','麻油猪肉'),(66,94,'en','salmon',''),(67,94,'zh','三文鱼',''),(70,95,'en','Soy sauce marinated shrimp',''),(71,95,'zh','酱油虾',''),(72,96,'en','Wagyu beef',''),(73,96,'zh','和牛',''),(74,97,'en','baby corn',''),(75,97,'zh','玉米笋',''),(76,98,'en','Chinese cabbage',''),(77,98,'zh','白菜',''),(78,99,'en','french fries',''),(79,99,'zh','炸薯条',''),(80,100,'en','Nuggets',''),(81,100,'zh','掘金队',''),(82,101,'en','Egg tarts',''),(83,101,'zh','蛋挞',''),(84,102,'en','Vanilla ice cream',''),(85,102,'zh','香草冰淇淋','');
/*!40000 ALTER TABLE `menu_translations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `category_id` int NOT NULL,
  `image_url` text,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `menus_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES (85,'กะเพรา','',60.00,49,'01-1757319821056.jpg',1),(86,'คั่วพริกเกลือ','',60.00,49,'hq720-1757319940368.jpg',1),(87,'หมูสามชั้นสไลด์','',60.00,53,'1624526996022-1757320008246.jpg',1),(88,'เนื้อใบพาย','',80.00,53,'4355cb44bdf6479282762a40222c6ff1-1757320180852.jpg',1),(89,'เห็ดเข็มทอง','',50.00,54,'25043138_s-1-1757321184299.jpg',1),(90,'ผักกวางตุ้ง','',50.00,54,'à¸à¸§à¸²à¸à¸à¸¸à¹à¸-à¸à¸§à¸²à¸à¸¸à¸à¸®à¹à¸­à¸à¹à¸à¹-1757321249491.jpg',1),(91,'หมูสันนอกสไลด์','',60.00,53,'9901069_f7c0122b-628f-442d-adeb-1757321361878.png',1),(92,'ตับหมู','',60.00,53,'9901032_1c9646b3-ca09-43d2-b155-1757321523380.png',1),(93,'หมูหมัก','เนื้อหมูหมักกับน้ำมันงา',60.00,53,'dee327f0-7294-460f-adf1-255217137662-1757321583786.jpg',1),(94,'แซลมอน','',196.00,53,'320dsg-1757321732979.jpg',1),(95,'กุ้งดองซีอิ๋ว','',159.00,53,'2-6-1757321822559.jpg',1),(96,'เนื้อวากิว','',259.00,53,'aee7276cbd7540f8950d84062292bc6a-1757321883174.jpg',1),(97,'ข้าวโพดอ่อน','',50.00,54,'58152894371dcda945054ec2bda72e4e-1757321928595.jpg',1),(98,'ผักกาดขาว','',50.00,54,'6788a69bbf914e1b84f33a0471025dd6-1757322355006.jpg',1),(99,'เฟรนฟราย','',50.00,50,'French_Fries_1280-1757322487165.jpg',1),(100,'นักเก็ต','',50.00,50,'istockphoto-618209540-612x612-1757322505302.jpg',1),(101,'ทาร์ตไข่','',50.00,51,'eggtart004-1757322623101.jpg',1),(102,'ไอศกรีมวนิลา','',50.00,51,'iTopPlus718115583199-1757322646658.jpg',1);
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(100) NOT NULL,
  `area` varchar(100) NOT NULL,
  `note` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `notification_tables_FK` (`table_id`),
  CONSTRAINT `notification_tables_FK` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_item_choices`
--

DROP TABLE IF EXISTS `order_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_item_id` int NOT NULL,
  `choice_id` int DEFAULT NULL,
  `choice_label` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_item_id` (`order_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `order_item_choices_ibfk_1` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `order_item_choices_ibfk_2` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=158 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item_choices`
--

LOCK TABLES `order_item_choices` WRITE;
/*!40000 ALTER TABLE `order_item_choices` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `menu_id` int DEFAULT NULL,
  `menu_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_menus_FK` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=284 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_number` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(50) DEFAULT NULL,
  `area_name` varchar(100) DEFAULT NULL,
  `status` enum('pending','completed','cancelled') DEFAULT 'pending',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `round_number` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_unique` (`order_number`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=232 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Admin'),(2,'Owner');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `status` tinyint NOT NULL DEFAULT '0',
  `value` varchar(100) DEFAULT NULL,
  `mode` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_unique` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=521 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'is_buffet_enabled',0,NULL,NULL),(2,'vat_percent',0,'7','exclude'),(3,'service_charge_percent',0,'14',NULL),(4,'rounding_mode',1,NULL,'none'),(5,'restaurant_name',1,'',NULL),(6,'restaurant_phone',1,'',NULL),(7,'restaurant_company',1,'',NULL),(8,'restaurant_address',1,'',NULL),(9,'logo',0,NULL,NULL),(10,'multilang_mode',1,'',NULL);
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tables`
--

DROP TABLE IF EXISTS `tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tables` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_name` varchar(50) NOT NULL,
  `area_id` int NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `customer_count` int DEFAULT '0',
  `opened_at` timestamp NULL DEFAULT NULL,
  `current_round` int DEFAULT NULL,
  `order_token` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `area_id` (`area_id`),
  CONSTRAINT `tables_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=359 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tables`
--

LOCK TABLES `tables` WRITE;
/*!40000 ALTER TABLE `tables` DISABLE KEYS */;
INSERT INTO `tables` VALUES (329,'Z11',43,0,0,NULL,NULL,NULL),(330,'Z12',43,0,0,NULL,NULL,NULL),(331,'Z13',43,0,0,NULL,NULL,NULL),(332,'Z14',43,0,0,NULL,NULL,NULL),(333,'Z15',43,0,0,NULL,NULL,NULL),(334,'Z16',43,0,0,NULL,NULL,NULL),(335,'Z17',43,0,0,NULL,NULL,NULL),(336,'Z18',43,0,0,NULL,NULL,NULL),(337,'Z19',43,0,0,NULL,NULL,NULL),(338,'Z110',43,0,0,NULL,NULL,NULL),(339,'Z21',44,0,0,NULL,NULL,NULL),(340,'Z22',44,0,0,NULL,NULL,NULL),(341,'Z23',44,0,0,NULL,NULL,NULL),(342,'Z24',44,0,0,NULL,NULL,NULL),(343,'Z25',44,0,0,NULL,NULL,NULL),(344,'Z26',44,0,0,NULL,NULL,NULL),(345,'Z27',44,0,0,NULL,NULL,NULL),(346,'Z28',44,0,0,NULL,NULL,NULL),(347,'Z29',44,0,0,NULL,NULL,NULL),(348,'Z210',44,0,0,NULL,NULL,NULL),(349,'Z31',45,0,0,NULL,NULL,NULL),(350,'Z32',45,0,0,NULL,NULL,NULL),(351,'Z33',45,0,0,NULL,NULL,NULL),(352,'Z34',45,0,0,NULL,NULL,NULL),(353,'Z35',45,0,0,NULL,NULL,NULL),(354,'Z36',45,0,0,NULL,NULL,NULL),(355,'Z37',45,0,0,NULL,NULL,NULL),(356,'Z38',45,0,0,NULL,NULL,NULL),(357,'Z39',45,0,0,NULL,NULL,NULL),(358,'Z310',45,0,0,NULL,NULL,NULL);
/*!40000 ALTER TABLE `tables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) NOT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `users_role_FK` (`role_id`),
  CONSTRAINT `users_role_FK` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (5,'admin','Admin','$2b$10$LpDa9OflMXhzeSutuYyfSeO66aputiPeogSZ/TlR/l06Lhur7OUdi',1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'pos'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-08 17:11:50
