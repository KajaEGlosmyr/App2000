const express = require('express');
const multer = require('multer');
const Klubb = require('../models/Klubb'); 
const storage = multer.memoryStorage(); 
const router = express.Router();

const mongoose = require('mongoose');

// AM : Her ligger alle routes som er laget til Klubb. 
// Multer konfigurasjon for filopplasting med 5mb begrensning
// AI hjelp:  med pdf opplasting, sleting og "henting", skjelett for errorhondtering og logging
// Henting/lesing av pdf fungerer ikke i heroku kun lokalt på loacalhost5001. 

const upload = multer({
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// Lag ny klubb med 
router.post('/new', upload.single('medlemInfoPDF'), async (req, res) => {
  try {
    const { klubbNavn, kommune, fylke, ikkeMedlemNyheter, medlemNyheter } = req.body;

    // Validere input
    if (!klubbNavn || !kommune || !fylke) {
      return res.status(400).json({ message: 'klubbNavn, kommune, and fylke are required' });
    }

    const newKlubb = new Klubb({
      klubbNavn,
      kommune,
      fylke,
      ikkeMedlemNyheter: JSON.parse(ikkeMedlemNyheter || '[]'), 
      medlemNyheter: JSON.parse(medlemNyheter || '[]'), 
      medlemInfoPDF: req.file ? req.file.buffer : null, 
    });

    await newKlubb.save();
    res.status(201).json(newKlubb);
  } catch (error) {
    console.error('Error creating new klubb:', error);
    res.status(500).json({ message: 'Failed to create new klubb' });
  }
});

// POST route for ikkeMedlemNyheter 
router.post('/:id/ikkeMedlemNyheter', async (req, res) => {
  try {
    const { id } = req.params;
    const { mainText, subText } = req.body;

    // Validate input
    if (!mainText) {
      return res.status(400).json({ 
        message: 'mainText is required',
        received: req.body 
      });
    }

    const newItem = {
      id: new mongoose.Types.ObjectId(),
      mainText,
      subText: subText || '',
      dato: new Date()
    };

    const updatedKlubb = await Klubb.findByIdAndUpdate(
      id,
      { 
        $push: { 
          ikkeMedlemNyheter: newItem
        } 
      },
      { 
        new: true,
        runValidators: true
      }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ 
        message: 'Klubb not found',
        availableKlubber: await Klubb.find().select('_id klubbNavn')
      });
    }

 
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Database error:', {
      params: req.params,
      body: req.body,
      error: error.message
    });
    res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }
});

// POST route for medlemNyheter
router.post('/:id/medlemNyheter', async (req, res) => {
  try {
    const { id } = req.params;
    const { mainText, subText } = req.body;

    if (!mainText) {
      return res.status(400).json({ 
        message: 'mainText is required',
        received: req.body 
      });
    }

    const newItem = {
      id: new mongoose.Types.ObjectId(),
      mainText,
      subText: subText || '',
      dato: new Date()
    };

    const updatedKlubb = await Klubb.findByIdAndUpdate(
      id,
      { 
        $push: { 
          medlemNyheter: newItem
        } 
      },
      { 
        new: true,
        runValidators: true
      }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ 
        message: 'Klubb not found',
        availableKlubber: await Klubb.find().select('_id klubbNavn')
      });
    }

   
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }
});

// PUT / endre i medlemNyheter
router.put('/:klubbId/medlemNyheter/:itemId', async (req, res) => {
  try {
    const { klubbId, itemId } = req.params;
    const { mainText, subText } = req.body;

    if (!mainText) {
      return res.status(400).json({ message: 'mainText is required' });
    }

    const updatedKlubb = await Klubb.findOneAndUpdate(
      {
        _id: klubbId,
        'medlemNyheter.id': itemId
      },
      {
        $set: {
          'medlemNyheter.$.mainText': mainText,
          'medlemNyheter.$.subText': subText || '',
          'medlemNyheter.$.dato': new Date() 
        }
      },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ 
        message: 'Klubb or news item not found',
        availableItems: updatedKlubb?.medlemNyheter?.map(item => item.id) || []
      });
    }

    const updatedItem = updatedKlubb.medlemNyheter.find(item => item.id === itemId);
    res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Error updating news item:', error);
    res.status(500).json({ 
      message: 'Failed to update news item',
      error: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }
});

// Slett for medlemNyheter
router.delete('/:klubbId/medlemNyheter/:itemId', async (req, res) => {
  try {
    const { klubbId, itemId } = req.params;

    const updatedKlubb = await Klubb.findByIdAndUpdate(
      klubbId,
      { $pull: { medlemNyheter: { id: itemId } } },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json({ 
      message: 'News item deleted successfully',
      remainingCount: updatedKlubb.medlemNyheter.length
    });
  } catch (error) {
    console.error('Error deleting news item:', error);
    res.status(500).json({ 
      message: 'Failed to delete news item',
      error: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }
});

// PUT / endre i ikkeMedlemNyheter
router.put('/:klubbId/ikkeMedlemNyheter/:itemId', async (req, res) => {
  try {
    const { klubbId, itemId } = req.params;
    const { mainText, subText } = req.body;

    if (!mainText) {
      return res.status(400).json({ message: 'mainText is required' });
    }

    const updatedKlubb = await Klubb.findOneAndUpdate(
      {
        _id: klubbId,
        'ikkeMedlemNyheter.id': itemId
      },
      {
        $set: {
          'ikkeMedlemNyheter.$.mainText': mainText,
          'ikkeMedlemNyheter.$.subText': subText || ''
        }
      },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ message: 'Klubb or news item not found' });
    }

    
    const updatedItem = updatedKlubb.ikkeMedlemNyheter.find(item => item.id === itemId);
    res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Error updating news item:', error);
    res.status(500).json({ message: 'Failed to update news item' });
  }
});

//Slett ikkeMedlemNyheter
router.delete('/:klubbId/ikkeMedlemNyheter/:itemId', async (req, res) => {
  try {
    const { klubbId, itemId } = req.params;

    const updatedKlubb = await Klubb.findByIdAndUpdate(
      klubbId,
      { $pull: { ikkeMedlemNyheter: { id: itemId } } },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json({ message: 'News item deleted successfully' });
  } catch (error) {
    console.error('Error deleting news item:', error);
    res.status(500).json({ message: 'Failed to delete news item' });
  }
});



// Henter alle klubber!
router.get('/', async (req, res) => {
  try {
    const klubber = await Klubb.find(); // Fetch all Klubb objects from the database
    res.status(200).json(klubber); // Return the list of Klubb objects as JSON
  } catch (error) {
    console.error('Error fetching klubber:', error);
    res.status(500).json({ message: 'Failed to fetch klubber' });
  }
});

// Henter EN klubb !
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const klubb = await Klubb.findById(id);
    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json(klubb);
  } catch (error) {
    console.error('Error fetching klubb:', error);
    res.status(500).json({ message: 'Failed to fetch klubb' });
  }
});




// GET henter bare ikkeMedlemNyheter for en klubb
router.get('/:id/ikkeMedlemNyheter', async (req, res) => {
  try {
    const { id } = req.params;
    
    const klubb = await Klubb.findById(id);
    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }
    res.status(200).json(klubb.ikkeMedlemNyheter);
  } catch (error) {
    console.error('Error fetching ikkeMedlemNyheter:', error);
    res.status(500).json({ message: 'Failed to fetch ikkeMedlemNyheter' });
  }
});

// GET henter bare MedlemNyheter for en klubb
router.get('/:id/medlemNyheter', async (req, res) => {
  try {
    const { id } = req.params;
    
    const klubb = await Klubb.findById(id);
    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }
    res.status(200).json(klubb.medlemNyheter);
  } catch (error) {
    console.error('Error fetching MedlemNyheter:', error);
    res.status(500).json({ message: 'Failed to fetch MedlemNyheter' });
  }
});

// henter klubb pdfer!
router.get('/:klubbId/pdf', async (req, res) => {
  try {
    const klubb = await Klubb.findById(req.params.klubbId);
    if (!klubb) return res.status(404).send('Klubb ikke funnet');

    const pdfList = klubb.pdfDocuments.map((pdf) => ({
      id: pdf._id.toString(), 
      filename: pdf.filename,
      uploadedAt: pdf.uploadedAt,
      size: pdf.data.length,
    }));

    res.json(pdfList);
  } catch (err) {
    console.error('Feil ved henting av PDF-er:', err);
    res.status(500).send('Noe gikk galt');
  }
});

// lister alle pdf i klubb
router.get('/:id/pdf', async (req, res) => {
  try {
    const { id } = req.params;
    const klubb = await Klubb.findById(id).select('pdfDocuments');

    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    if (!klubb.pdfDocuments || klubb.pdfDocuments.length === 0) {
      return res.status(200).json([]);
    }

    const pdfList = klubb.pdfDocuments.map(doc => ({
      id: doc._id,
      filename: doc.filename,
      uploadedAt: doc.uploadedAt,
      size: doc.data?.length || 0
    }));

    res.status(200).json(pdfList);
  } catch (error) {
    console.error('Error fetching PDF list:', error);
    res.status(500).json({ message: 'Failed to fetch PDF list' });
  }
});


// henter spesifik pdf i klubb
router.get('/:klubbId/pdf/:pdfId', async (req, res) => {
  try {
    const { klubbId, pdfId } = req.params;

    const klubb = await Klubb.findById(klubbId);
    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    const pdfDoc = klubb.pdfDocuments.find(doc => doc._id.toString() === pdfId);
    if (!pdfDoc) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${pdfDoc.filename}"`,
    });

    res.send(pdfDoc.data);
  } catch (error) {
    console.error('Error fetching PDF:', error);
    res.status(500).json({ message: 'Failed to fetch PDF' });
  }
});


router.post('/:id/pdf', upload.array('pdfs', 5), async (req, res) => {
  try {
    const { id } = req.params;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'No PDF files provided' });
    }

   
    const invalidFiles = files.filter(file => file.mimetype !== 'application/pdf');
    if (invalidFiles.length > 0) {
      return res.status(400).json({ message: 'Only PDF files are allowed' });
    }

    const pdfDocuments = files.map(file => ({
      filename: file.originalname,
      data: file.buffer,
      uploadedAt: new Date()
    }));

    const updatedKlubb = await Klubb.findByIdAndUpdate(
      id,
      { $push: { pdfDocuments: { $each: pdfDocuments } } },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json({ 
      message: 'PDFs uploaded successfully',
      count: files.length,
      filenames: files.map(f => f.originalname)
    });
  } catch (error) {
    console.error('Error uploading PDFs:', error);
    res.status(500).json({ message: 'Failed to upload PDFs' });
  }
});

// henter alle pdf i klubb --> Denne fungerte tideligere, men blitt nedgradert til å hente bare klubbnavn og id
router.get('/:id/pdf', async (req, res) => {
  try {
    const { id } = req.params;
    const klubb = await Klubb.findById(id).select('pdfDocuments');

    if (!klubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    if (!klubb.pdfDocuments || klubb.pdfDocuments.length === 0) {
      return res.status(200).json([]);
    }

    const pdfList = klubb.pdfDocuments.map(doc => ({
      id: doc._id,
      filename: doc.filename,
      uploadedAt: doc.uploadedAt,
      size: doc.data?.length || 0
    }));

    res.status(200).json(pdfList);
  } catch (error) {
    console.error('Error fetching PDF list:', error);
    res.status(500).json({ message: 'Failed to fetch PDF list' });
  }
});




// Slett en spesifik PDF fra en klubb
router.delete('/:id/pdf/:pdfId', async (req, res) => {
  try {
    const { id, pdfId } = req.params;
    const updatedKlubb = await Klubb.findByIdAndUpdate(
      id,
      { $pull: { pdfDocuments: { _id: pdfId } } },
      { new: true }
    );

    if (!updatedKlubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json({ 
      message: 'PDF deleted successfully',
      remainingCount: updatedKlubb.pdfDocuments.length
    });
  } catch (error) {
    console.error('Error deleting PDF:', error);
    res.status(500).json({ message: 'Failed to delete PDF' });
  }
});




// Slett en klubb
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedKlubb = await Klubb.findByIdAndDelete(id);

    if (!deletedKlubb) {
      return res.status(404).json({ message: 'Klubb not found' });
    }

    res.status(200).json({ message: 'Klubb deleted successfully' });
  } catch (error) {
    console.error('Error deleting klubb:', error);
    res.status(500).json({ message: 'Failed to delete klubb' });
  }
});


// Slatter alle klubber
router.delete('/', async (req, res) => {
  try {
    const result = await Klubb.deleteMany({}); // Empty filter deletes all documents
    res.status(200).json({
      message: `Successfully deleted ${result.deletedCount} klubber`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting klubber:', error);
    res.status(500).json({ 
      message: 'Failed to delete klubber',
      error: error.message 
    });
  }
});


module.exports = router;




