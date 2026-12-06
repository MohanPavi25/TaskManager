import Task from "../models/taskModal.js";

//CREATE NEW TASK
export const createTask = async (req, res) => {
  try {
    const { title, completed, dueDate, priority, description } = req.body;
    const task = new Task({
      title,
      dueDate,
      priority,
      description,
      completed: completed === "Yes" || completed === true,
      owner: req.user.id,
    });
    const saved = await task.save();
    res.status(201).json({ success: true, task: saved });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//GET ALL TASKS FOR LOOGED - IN USER
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//GET SINGLE TASKS BY ID(IT SHOULD BELOGS TO THAT USER)
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById({
      _id: req.params.id,
      owner: req.user.id,
    });
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not Found" });
    }
    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//UPDATE A TASK
export const updateTask = async (req, res) => {
  try {
    const data = { ...req.body };
    // if (data.completed !== undefined) {
    //   data.completed === "Yes" || data.completed === true;
    // }
    if (data.completed !== undefined) {
      // force completed into a boolean
      if (typeof data.completed === "string") {
        data.completed = data.completed.toLowerCase() === "yes"; // "Yes" → true, "No" → false
      } else {
        data.completed = Boolean(data.completed); // numbers/booleans
      }
    }

    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      data,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Task Not Founded" });
    }
    res.json({ success: true, task: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Task Not Founded" });
    }
    res.json({ success: true, message: "Task deleted"  });
  } catch (error) {
     res.status(500).json({ success: false, message: error.message });
  }
};
