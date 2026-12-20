const User = require('../Model/User');
const Deposit = require('../Model/depositSchema');
const Widthdraw = require('../Model/widthdrawSchema');
const Trade = require("../Model/livetradingSchema");
const Upgrade = require("../Model/upgradeSchema");
const Verify = require("../Model/verifySchema");
const jwt = require('jsonwebtoken');
// const nodemailer = require("nodemailer");



// handle errors
const handleErrors = (err) => {
    console.log(err.message, err.code);
    let errors = { email: '', password: '', };
  
    // duplicate email error
    if (err.code === 11000) {
      errors.email = 'that email is already registered';
      return errors;
    }
  
    // validation errors
    if (err.message.includes('user validation failed')) {
      // console.log(err);
      Object.values(err.errors).forEach(({ properties }) => {
        // console.log(val);
        // console.log(properties);
        errors[properties.path] = properties.message;
      });
    }
  
    return errors;
  }




  const maxAge = 3 * 24 * 60 * 60;
  const createToken = (id) => {
    return jwt.sign({ id }, 'piuscandothis', {
      expiresIn: maxAge
    });
  };




module.exports.homePage = (req, res)=>{
res.render("index")
}

module.exports.aboutPage = (req, res)=>{
    res.render("about")
    }
    
module.exports.invplanPage = async(req, res)=>{
    res.render("inv-plans")
}

    module.exports.contactPage = (req, res)=>{
        res.render("contact")
   }
        
   module.exports.affliatePage = (req, res)=>{
    res.render("affiliate")
    }
    

   module.exports.faqPage = (req, res)=>{
    res.render("faqs")
    }
    
    module.exports.termsPage = (req, res)=>{
        res.render("terms")
    }

    module.exports.registerPage = (req, res)=>{
        res.render("register")
    }
    
    




module.exports.register_post = async (req, res) =>{
    const {fullname,country, gender,tel,email, password, } = req.body;
    try {
        const user = await User.create({fullname,country, gender, tel, email,  password });
        const token = createToken(user._id);
        res.cookie('jwt', token, { httpOnly: true, maxAge: maxAge * 1000 });
        res.status(201).json({ user: user._id });

        // if(user){
        //   sendEmail(req.body.fullname,req.body.email, req.body.password)
        // }else{
        //   console.log(error);
        // }
      }
    
        catch(err) {
            const errors = handleErrors(err);
            res.status(400).json({ errors });
          }
    
}

module.exports.loginPage = (req, res)=>{
    res.render("login")
}

const loginEmail = async (  email ) =>{
    
  try {
    const transporter =  nodemailer.createTransport({
      host: 'mail.globalflextyipsts.com',
      port:  465,
      auth: {
        user: 'globalfl',
        pass: 'bpuYZ([EHSm&'
      }
  
      });
    const mailOptions = {
      from:'globalfl@globalflextyipsts.com',
      to:email,
      subject: 'Your account has recently been logged In',
      html: `<p>Greetings,${email}<br>your trading account has just been logged in by a device .<br>
     if it's not you kindly message support to terminate access  <br>You can login here: https://cryptoguidetrades.com/login.<br>Thank you.</p>`
  }
  transporter.sendMail(mailOptions, (error, info) =>{
    if(error){
        console.log(error);
        res.send('error');
    }else{
        console.log('email sent: ' + info.response);
        res.send('success')
    }
})


  } catch (error) {
    console.log(error.message);
  }
}



module.exports.login_post = async(req, res) =>{
    const { email, password } = req.body;

    try {
      const user = await User.login(email, password);
      const token = createToken(user._id);
      res.cookie('jwt', token, { httpOnly: true, maxAge: maxAge * 1000 });
      res.status(200).json({ user: user._id });

        // if(user){
        //   loginEmail(req.body.email)
        // }else{
        //   console.log(error);
        // }
    } 
    catch (err) {
      const errors = handleErrors(err);
      res.status(400).json({ errors });
    }
}

module.exports.loginAdmin = (req, res)=>{
    res.render("loginAdmin")
}

module.exports.dashboardPage = async(req, res) =>{
  res.render('dashboard');
}

module.exports.navbarPage = async(req, res)=>{
    res.render("navbarPage")
    }

module.exports.verifyPage = async(req, res)=>{
    res.render("verify")
}



module.exports.verifyPage_post = async(req, res)=>{
    // const { email, username,fullname,city,gender,dateofBirth,marital,age,address,image} =req.body
    let theImage;
    let uploadPath;
    let newImageName;

    if(!req.files || Object.keys(req.files).length === 0){
        console.log('no files to upload')
    }else{
            theImage = req.files.image;
            newImageName = theImage.name;
            uploadPath = require('path').resolve('./') + '/Public/IMG_UPLOADS' + newImageName

            theImage.mv(uploadPath, function(err){
                if(err){
                    console.log(err)
                }
           })

    }
    try{
        const verification = new Verify({
            email: req.body.email,
             username: req.body.username,
             fullname: req.body.fullname,
             city: req.body.city,
             gender: req.body.gender,
             dateofBirth: req.body.dateofBirth,
             marital: req.body.marital,
             age: req.body.age,
             address: req.body.address,
             image: newImageName
        })
        verification.save()
        const id = req.params.id;
        const user = await User.findById(id);
        user.verified.push(verification);
        // await User.findById(id).populate("verify")
        await user.save();

        // if(user){
        //     verifyEmail(req.body.fullname)
            res.redirect("/dashboard")   
        // }else{
        //     console.log(error)
        // }
    }catch(error){
        console.log(error)
    }

}

module.exports.accountPage = async(req, res) =>{
//   const id = req.params.id
//   const user = await User.findById(id);
  res.render('account')
}

module.exports.editProfilePage = async(req, res)=>{
    res.render("editProfile")
}

module.exports.transactionPage = async(req, res)=>{

    res.render("transactions")
}


module.exports.livePage = async(req, res)=>{
    res.render("live")
}

module.exports.livePage_post = async(req, res)=>{
    // const {type,currencypair, lotsize, entryPrice, stopLoss,  takeProfit, action} = req.body
    try {
        const liveTrade = new Trade({
            type: req.body.type,
            currencypair: req.body.currencypair, 
            lotsize: req.body.lotsize,
             entryPrice: req.body.entryPrice,
             stopLoss: req.body.stopLoss,
             takeProfit: req.body.takeProfit,
             action:req.body.action
        })
        liveTrade.save()
        const id = req.params.id;
        const user = await User.findById( id);
        user.livetrades.push(liveTrade)
        await user.save();

        res.render("liveHistory", {user})
       
    } catch (error) {
        console.log(error)
    }
}

module.exports.tradingHistory = async(req, res)=>{
  const id = req.params.id
  const user = await User.findById(id).populate("livetrades")
  res.render("liveHistory",{user})
}

module.exports.upgradePage = async(req, res)=>{
    res.render("accountUpgrade")
}

module.exports.upgradePage_post = async(req, res)=>{
    // const {amount, method,image} = req.body
    let theImage;
    let uploadPath;
    let newImageName;

    if(!req.files || Object.keys(req.files).length === 0){
        console.log('no files to upload')
    }else{
            theImage = req.files.image;
            newImageName = theImage.name;
            uploadPath = require('path').resolve('./') + '/Public/IMG_UPLOADS' + newImageName

            theImage.mv(uploadPath, function(err){
                if(err){
                    console.log(err)
                }
            })

    }
    try {
        const upgrade = new Upgrade({
            amount: req.body.amount,
             method: req.body.method,
             image: newImageName
        })
        upgrade.save()
        const id = req.params.id;
        const user = await User.findById( id);
         user.upgrades.push(upgrade)
        //  await User.findById(id).populate("upgrades")
        await user.save();

        // if(user){
        //     upgradeEmail(req.body.amount, req.body.method)
            // req.flash('success_msg', 'your upgrade under review')
            res.redirect("/dashboard")
        // }else{
        //       console.log(error);
        //     }
    } catch (error) {
        console.log(error)
    }
}


module.exports.depositPage = async(req, res) =>{
    res.render("fundAccount")
}



module.exports.depositPage_post = async (req, res) => {
    try {
        const { userId } = req.params;
        const { amount, type } = req.body;

        // Validate inputs
        if (!amount || amount < 5 || !type) {
            return res.status(400).json({ error: 'Invalid input' });
        }

        // Process the deposit (e.g., save to database, log session)
        // Example: Save to session or database
        req.session.deposit = { amount, type };

        // Respond with success
        res.status(200).json({ success: true, message: 'Deposit processed' });
    } catch (error) {
        console.error('Deposit error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports.paymentPage = async(req, res) =>{
    // const { depositAmount, depositMethod } = req.session;
    // if (!depositAmount || !depositMethod) {
    //     return res.redirect('/deposit'); // Redirect back if session data is missing
    // }
    res.render('payment');
}

module.exports.widthdrawPage = async(req, res)=>{
    res.render("widthdrawFunds")
}



module.exports.paymentPage_post = async (req, res) => {
    let theImage;
    let newImageName;

    // Handle file upload
    if (!req.files || Object.keys(req.files).length === 0) {
        req.flash('error_msg', 'Please upload a proof of payment.');
        return res.redirect(`/deposit/${req.params.id}`);
    }

    theImage = req.files.image;
    newImageName = `${Date.now()}_${theImage.name}`; // Add timestamp to avoid filename conflicts
     uploadPath = require('path').resolve('./') + '/Public/IMG_UPLOADS' + newImageName

    try {
        // Move the uploaded file
        await theImage.mv(uploadPath);

        // Create new deposit
        const deposit = new Deposit({
            type: req.body.type,
            amount: req.body.amount,
            image: newImageName,
            narration: req.body.narration || 'Payment', // Use default if narration is empty
            owner: req.params.id // Set owner to the user ID from params
        });

        // Save deposit
        await deposit.save();

        // Update user's deposits
        const user = await User.findById(req.params.id);
        if (!user) {
            req.flash('error_msg', 'User not found.');
            return res.redirect(`/deposit/${req.params.id}`);
        }

        user.deposits.push(deposit._id);
        await user.save();

        // Send success message and redirect to deposit history
        req.flash('success_msg', 'Your deposit has been submitted successfully.');
         res.render("depositHistory",{user})
    } catch (error) {
        console.error('Error processing deposit:', error);
        req.flash('error_msg', 'An error occurred while processing your deposit.');
        res.redirect(`/deposit/${req.params.id}`);
    }
};






module.exports.depositHistory = async(req, res) =>{
    try {
      const id = req.params.id
  const user = await User.findById(id).populate("deposits")
    res.render('depositHistory', { user});
    } catch (error) {
      console.log(error)
    }
}


module.exports.widthdrawPage_post = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    if (!user) {
      req.flash('error_msg', 'User not found.');
      return res.redirect('/withdrawal');
    }

    const amount = parseFloat(req.body.amount);
    const profit = parseFloat(user.profit.replace('$', '')) || 0; // Convert profit to number, remove $

    // Validation 1: Check if profit is zero
    if (profit === 0) {
      req.flash('error_msg', 'You cannot withdraw because your profit balance is $0.00.');
      return res.redirect('/withdrawal');
    }

    // Validation 2: Check if amount exceeds profit
    if (amount > profit) {
      req.flash('error_msg', `Withdrawal amount ($${amount.toFixed(2)}) exceeds your profit balance ($${profit.toFixed(2)}).`);
      return res.redirect('/withdrawal');
    }

    // Validation 3: Ensure amount is positive and valid
    if (isNaN(amount) || amount <= 0) {
      req.flash('error_msg', 'Please enter a valid withdrawal amount greater than $0.');
      return res.redirect('/withdrawal');
    }

    // Validation 4: Ensure payment method is selected
    if (!req.body.type) {
      req.flash('error_msg', 'Please select a withdrawal method.');
      return res.redirect('/withdrawal');
    }

    // Create new withdrawal
    const widthdraw = new Widthdraw({
      amount: amount,
      type: req.body.type,
      status: 'pending', // Default status as per schema
      narration: req.body.narration || 'Narration', // Use provided narration or default
      owner: user._id, // Link withdrawal to user
    });

    // Save withdrawal and update user's withdrawals array
    await widthdraw.save();
    user.widthdraws.push(widthdraw._id);
    await user.save();

    // Set success message
    req.flash('success_msg', `Withdrawal request of $${amount.toFixed(2)} submitted successfully!`);
    res.redirect(`/widthdrawHistory/${id}`);

  } catch (error) {
    console.error('Withdrawal error:', error);
    req.flash('error_msg', 'An error occurred while processing your withdrawal. Please try again.');
    res.redirect('/withdrawal');
  }
};
 



module.exports.widthdrawHistory = async(req, res) =>{
  const id = req.params.id
    const user = await User.findById(id).populate("widthdraws")
     res.render('widthdrawHistory', { user})
}


module.exports.logout_get = (req, res) => {
    res.cookie('jwt', '', { maxAge: 1 });
    res.redirect('/');
  }



