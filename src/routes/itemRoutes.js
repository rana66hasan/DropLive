const express = require("express")
const router = express.Router()

const itemController = require("../controllers/itemController")
const upload = require("../middlewares/upload")

router.post("/", upload.single("image"), itemController.createItem.bind(itemController))

router.get("/", itemController.getItems.bind(itemController))

router.post("/:id/like", itemController.toggleLike.bind(itemController))

router.delete("/:id", itemController.deleteItem.bind(itemController))

router.put("/:id", upload.single("image"), itemController.updateItem.bind(itemController))

module.exports = router